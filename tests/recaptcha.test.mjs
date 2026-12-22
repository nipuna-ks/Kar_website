import test from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {readConfig,createGateway} from '../gateway.mjs';
import {assessRecaptcha} from '../recaptcha-server.mjs';
import {RECAPTCHA_SITE_KEY} from '../src/recaptcha-config.mjs';
import {recaptchaToken} from '../src/recaptcha-client.mjs';
const config=readConfig({KARSTATION_PUBLIC_ORIGIN:'https://web.invalid',
  KARSTATION_API_ORIGIN:'https://api.invalid',KARSTATION_RECAPTCHA_API_KEY:randomUUID()});
const request=new Request('https://web.invalid/api/auth/login');
test('assessment checks action, hostname, validity and score',async()=>{
  const token=randomUUID(), action='login';
  const good={tokenProperties:{valid:true,action,hostname:'web.invalid'},riskAnalysis:{score:0.8}};
  const check=assessment=>assessRecaptcha(config,token,action,request,async (url,opts)=>{
    assert.ok(url.includes('/projects/'));
    assert.equal(opts.headers['X-Goog-Api-Key'],config.recaptchaApiKey);
    assert.equal(JSON.parse(opts.body).event.siteKey,RECAPTCHA_SITE_KEY);
    return Response.json(assessment);
  });
  assert.equal(await check(good),'allowed');
  for (const bad of [
    {...good,tokenProperties:{...good.tokenProperties,valid:false}},
    {...good,tokenProperties:{...good.tokenProperties,action:'other'}},
    {...good,tokenProperties:{...good.tokenProperties,hostname:'other.invalid'}},
    {...good,riskAnalysis:{score:0.1}}
  ]) assert.equal(await check(bad),'denied');
  assert.equal(await assessRecaptcha(config,token,action,request,async()=>{throw Error();}),'unavailable');
  assert.equal(await assessRecaptcha({...config,recaptchaApiKey:''},token,action,request),'unavailable');
});
test('protected requests without a token never reach the account backend',async()=>{
  let calls=0;
  const gateway=createGateway(config,async()=>{calls++;throw Error();});
  const response=await gateway(new Request('https://web.invalid/api/auth/reset',{method:'POST',
    headers:{'Content-Type':'application/json',Origin:'https://web.invalid'},
    body:JSON.stringify({email:randomUUID()+'@invalid.test'})}));
  assert.equal(response.status,403);
  assert.equal(calls,0);
});
test('browser helper requests a fresh token for each protected action',async()=>{
  const actions=[];
  globalThis.grecaptcha={enterprise:{ready:fn=>fn(),execute:async (key,options)=>{
    assert.equal(key,RECAPTCHA_SITE_KEY);actions.push(options.action);return randomUUID();
  }}};
  try {
    assert.equal(await recaptchaToken('subscriptions/quote'),null);
    const a=await recaptchaToken('auth/login'), b=await recaptchaToken('auth/login');
    assert.notEqual(a,b);
    assert.deepEqual(actions,['login','login']);
  } finally { delete globalThis.grecaptcha; }
});
