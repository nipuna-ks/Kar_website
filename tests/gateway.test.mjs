import test from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {readConfig,createGateway,secureResponse} from '../gateway.mjs';
import {readFile,stat} from 'node:fs/promises';
import worker from '../worker.mjs';

const config=readConfig({
  KARSTATION_PUBLIC_ORIGIN:'https://web.invalid',
  KARSTATION_API_ORIGIN:'https://api.invalid',
  KARSTATION_TERMS_URL:'https://legal.invalid/terms',
  KARSTATION_PRIVACY_URL:'https://legal.invalid/privacy',
  KARSTATION_CHECKOUT_ORIGINS:'https://pay.invalid',
  KARSTATION_RECAPTCHA_API_KEY:randomUUID()
});
function post(route,data,origin='https://web.invalid') {
  return new Request('https://web.invalid/api/'+route,{method:'POST',
    headers:{'Content-Type':'application/json',Origin:origin},body:JSON.stringify(data)});
}
test('local dev serves quotes without a production API',async()=>{
  const local=readConfig({KARSTATION_LOCAL_DEV:'true',KARSTATION_PUBLIC_ORIGIN:'http://localhost:3000',
    KARSTATION_RECAPTCHA_API_KEY:randomUUID(),KARSTATION_PAYMENT_DEV_STUB:'true'});
  const gateway=createGateway(local,async(url,options)=>{
    if (url.includes('recaptchaenterprise.googleapis.com')) {
      const {event}=JSON.parse(options.body);
      return Response.json({tokenProperties:{valid:true,action:event.expectedAction,hostname:'localhost'},riskAnalysis:{score:0.9}});
    }
    throw Error('unexpected '+url);
  });
  const cfg=await (await gateway(new Request('http://localhost:3000/api/config'))).json();
  assert.equal(cfg.backendConfigured,true);
  assert.equal(cfg.checkoutConfigured,true);
  assert.equal(cfg.localDev,true);
  const selection={plan:'Growth',users:1,country:'US',code:''};
  const quote=await (await gateway(post('subscriptions/quote',selection,'http://localhost:3000'))).json();
  assert.equal(quote.monthlyTotal,60);
  assert.equal(quote.includedUsers,10);
  const owner={firstName:'A',lastName:'B',email:'a@invalid.test',nic:'123'};
  const checkout=await (await gateway(post('subscriptions/checkout',{
    ...selection,quoteId:quote.quoteId,owner,identityConsent:true,termsAccepted:true,recaptchaToken:randomUUID()},'http://localhost:3000'))).json();
  assert.match(checkout.checkoutUrl,/dev-redirect/);
});
test('unconfigured deployment blocks account and checkout requests',async()=>{
  const gateway=createGateway(readConfig());
  const response=await gateway(new Request('https://web.invalid/api/config'));
  assert.equal((await response.clone().json()).backendConfigured,false);
  assert.equal((await gateway(post('auth/login',{}))).status,503);
  const secured=secureResponse(response,readConfig());
  assert.equal(secured.headers.get('x-content-type-options'),'nosniff');
});
test('gateway validates requests, quotes and redirect destinations',async()=>{
  let calls=0;
  const gateway=createGateway(config,async (url,options)=>{
    calls++;
    if (url.startsWith('https://recaptchaenterprise.googleapis.com/')) {
      const {event}=JSON.parse(options.body);
      return Response.json({tokenProperties:{valid:true,action:event.expectedAction,hostname:'web.invalid'},riskAnalysis:{score:0.9}});
    }
    if (url.endsWith('/subscriptions/quote'))
      return Response.json({quoteId:randomUUID(),currency:'USD',monthlyTotal:60,verificationFee:0.15,codeValid:true});
    if (url.endsWith('/subscriptions/checkout'))
      return Response.json({checkoutUrl:'https://unapproved.invalid/pay'});
    throw Error('Unexpected request');
  });
  const selection={plan:'Growth',users:1,country:'LK',code:''};
  assert.equal((await gateway(post('subscriptions/quote',selection,'https://other.invalid'))).status,403);
  assert.equal((await gateway(post('subscriptions/quote',{...selection,users:0}))).status,400);
  assert.equal(calls,0);
  const quote=await (await gateway(post('subscriptions/quote',selection))).json();
  assert.equal(quote.verificationFee,0.15);
  const id=randomUUID();
  const owner={firstName:id,lastName:id,email:id+'@invalid.test',nic:id};
  const checkout={...selection,quoteId:quote.quoteId,owner,identityConsent:true,termsAccepted:true,recaptchaToken:randomUUID()};
  assert.equal((await gateway(post('subscriptions/checkout',{...checkout,identityConsent:false}))).status,400);
  assert.equal((await gateway(post('subscriptions/checkout',checkout))).status,502);
});
test('built assets and route entry exist',async()=>{
  const html=await readFile(new URL('../dist/index.html',import.meta.url),'utf8');
  assert.match(html,/\/assets\/entry\.mjs/);
  const entry=await readFile(new URL('../dist/assets/entry.mjs',import.meta.url),'utf8');
  const imported=[...entry.matchAll(/from '\.\/([^']+)'/g)].map(m=>m[1]);
  for (const file of ['entry.mjs',...imported,'styles.css','forms.css','LICENSE-REACT.txt'])
    assert.ok((await stat(new URL('../dist/assets/'+file,import.meta.url))).isFile(),'missing dist/assets/'+file);
});
test('worker routes application pages to assets and protects API routes',async()=>{
  let target;
  const env={ASSETS:{fetch:async request=>{target=new URL(request.url).pathname;return new Response('page');}}};
  const page=await worker.fetch(new Request('https://web.invalid/account/login/'),env);
  assert.equal(target,'/index.html');
  assert.equal(page.headers.get('x-frame-options'),'DENY');
  const config=await worker.fetch(new Request('https://web.invalid/api/config'),env);
  assert.equal((await config.json()).backendConfigured,false);
  assert.equal((await worker.fetch(new Request('https://web.invalid/unknown'),env)).status,404);
});
