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
  const owner={firstName:'A',lastName:'B',email:'a@invalid.test',phone:'123',nic:'123'};
  const checkout=await (await gateway(post('subscriptions/checkout',{
    ...selection,quoteId:quote.quoteId,owner,identityConsent:true,termsAccepted:true,recaptchaToken:randomUUID()},'http://localhost:3000'))).json();
  assert.equal(checkout.nextUrl,'/account/subscription-payment/');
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
  const owner={firstName:id,lastName:id,email:id+'@invalid.test',phone:id,nic:id};
  const checkout={...selection,quoteId:quote.quoteId,owner,identityConsent:true,termsAccepted:true,recaptchaToken:randomUUID()};
  assert.equal((await gateway(post('subscriptions/checkout',{...checkout,identityConsent:false}))).status,400);
  assert.equal((await gateway(post('subscriptions/checkout',checkout))).status,502);
});
test('validate-vendor maps existing and locked payment responses',async()=>{
  const payment=readConfig({
    KARSTATION_PUBLIC_ORIGIN:'https://web.invalid',
    KARSTATION_PAYMENT_SERVICE_URL:'https://pay.karstation.invalid',
    KARSTATION_WEBSITE_PAYMENT_KEY:'website-key',
    KARSTATION_RECAPTCHA_API_KEY:randomUUID(),
    KARSTATION_TERMS_URL:'https://legal.invalid/terms',
    KARSTATION_PRIVACY_URL:'https://legal.invalid/privacy'
  });
  const gateway=createGateway(payment,async(url,options)=>{
    if (String(url).includes('recaptchaenterprise.googleapis.com')) {
      const {event}=JSON.parse(options.body);
      return Response.json({tokenProperties:{valid:true,action:event.expectedAction,hostname:'web.invalid'},riskAnalysis:{score:0.9}});
    }
    if (String(url).includes('/vendors/validate-existing-vendor')) {
      const body=JSON.parse(options.body);
      if (body.email==='taken@invalid.test') return Response.json({exists:true,locked:false,retryAfterSeconds:0,lockStage:0});
      if (body.email==='locked@invalid.test') return Response.json({exists:true,locked:true,retryAfterSeconds:1200,lockStage:1},{status:429});
      return Response.json({exists:false,locked:false,retryAfterSeconds:0,lockStage:0});
    }
    throw Error('Unexpected request '+url);
  });
  const available=await gateway(post('subscriptions/validate-vendor',{email:'new@invalid.test',recaptchaToken:randomUUID()}));
  assert.equal(available.status,200);
  assert.equal((await available.json()).exists,false);
  const existing=await gateway(post('subscriptions/validate-vendor',{email:'taken@invalid.test',recaptchaToken:randomUUID()}));
  assert.equal(existing.status,409);
  assert.equal((await existing.json()).error,'This vendor is already registered.');
  const locked=await gateway(post('subscriptions/validate-vendor',{email:'locked@invalid.test',recaptchaToken:randomUUID()}));
  assert.equal(locked.status,429);
  assert.match((await locked.json()).error,/Too many attempts/);
  const checkout=await gateway(post('subscriptions/checkout',{
    plan:'Growth',users:1,country:'LK',code:'',quoteId:'q1',
    owner:{firstName:'A',lastName:'B',email:'taken@invalid.test',phone:'1',nic:'123'},
    identityConsent:true,termsAccepted:true,recaptchaToken:randomUUID()
  }));
  assert.equal(checkout.status,409);
});
test('validate-vendor blocks inactive identity vendors even when payment reports available',async()=>{
  const payment=readConfig({
    KARSTATION_PUBLIC_ORIGIN:'https://web.invalid',
    KARSTATION_PAYMENT_SERVICE_URL:'https://pay.karstation.invalid',
    KARSTATION_WEBSITE_PAYMENT_KEY:'website-key',
    KARSTATION_RECAPTCHA_API_KEY:randomUUID(),
    KARSTATION_LOOKUP_API_KEY:'lookup-key',
    KARSTATION_IDENTITY_LOOKUP_HOST:'qa.vendor.karstation.com',
    KARSTATION_IDENTITY_LOOKUP_PORT:'443',
    KARSTATION_TERMS_URL:'https://legal.invalid/terms',
    KARSTATION_PRIVACY_URL:'https://legal.invalid/privacy'
  });
  const gateway=createGateway(payment,async(url,options)=>{
    if (String(url).includes('recaptchaenterprise.googleapis.com')) {
      const {event}=JSON.parse(options.body);
      return Response.json({tokenProperties:{valid:true,action:event.expectedAction,hostname:'web.invalid'},riskAnalysis:{score:0.9}});
    }
    if (String(url).includes('/vendors/validate-existing-vendor')) {
      const body=JSON.parse(options.body);
      if (body.confirmedExisting===true && body.email==='pending@invalid.test') {
        return Response.json({exists:true,locked:false,retryAfterSeconds:0,lockStage:0});
      }
      return Response.json({exists:false,locked:false,retryAfterSeconds:0,lockStage:0});
    }
    if (String(url).includes('/users/lookup')) {
      const body=JSON.parse(options.body);
      if (body.email==='pending@invalid.test') {
        return Response.json({exists:true,user:{email:'pending@invalid.test',userType:'VENDOR',isActive:false}});
      }
      return Response.json({exists:false});
    }
    throw Error('Unexpected request '+url);
  });
  const pending=await gateway(post('subscriptions/validate-vendor',{email:'pending@invalid.test',recaptchaToken:randomUUID()}));
  assert.equal(pending.status,409);
  assert.equal((await pending.json()).error,'This vendor is already registered.');
  const available=await gateway(post('subscriptions/validate-vendor',{email:'new@invalid.test',recaptchaToken:randomUUID()}));
  assert.equal(available.status,200);
  assert.equal((await available.json()).exists,false);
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
