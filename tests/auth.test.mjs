import test from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {readConfig,createGateway} from '../gateway.mjs';
import {issueSessionHandoff,redeemSessionHandoff} from '../session-handoff-store.mjs';
import {redeemHandoff} from '../auth-server.mjs';

const env={
  KARSTATION_LOCAL_DEV:'true',
  KARSTATION_PUBLIC_ORIGIN:'http://localhost:3000',
  KARSTATION_RECAPTCHA_API_KEY:'test',
  KARSTATION_LOOKUP_API_KEY:'lookup-key',
  KARSTATION_IDENTITY_LOOKUP_HOST:'qa.vendor.karstation.com',
  KARSTATION_IDENTITY_LOOKUP_PORT:'443',
  KARSTATION_SESSION_APP_ORIGIN:'https://qa.vendor.karstation.com'
};

test('login returns vendor portal session URL when identity accepts credentials',async()=>{
  const gateway=createGateway(readConfig(env),async(url,init)=>{
    if (url.includes('recaptchaenterprise.googleapis.com')) {
      const {event}=JSON.parse(init.body);
      return Response.json({tokenProperties:{valid:true,action:event.expectedAction,hostname:'localhost'},riskAnalysis:{score:0.9}});
    }
    if (url.includes('/users/lookup')) {
      return Response.json({exists:true,user:{email:'vendor@test.invalid',isSubscribed:true}});
    }
    if (url.includes('/auth/login')) {
      return Response.json({authenticated:true,accessToken:'access-token-12345678',refreshToken:'refresh-token-12345678',user:{isSubscribed:true}});
    }
    throw Error('unexpected '+url);
  });
  const response=await gateway(new Request('http://localhost:3000/api/auth/login',{
    method:'POST',
    headers:{'Content-Type':'application/json',Origin:'http://localhost:3000'},
    body:JSON.stringify({email:'vendor@test.invalid',password:'secret',recaptchaToken:randomUUID()})
  }));
  assert.equal(response.status,200);
  const data=await response.json();
  assert.equal(data.subscribed,true);
  assert.match(data.sessionUrl,/^https:\/\/qa\.vendor\.karstation\.com\/session\?/);
  assert.match(data.sessionUrl,/handoff=/);
});

test('session handoff redeems tokens for vendor portal origin',()=>{
  const config=readConfig(env);
  const code=issueSessionHandoff(config,'access-token-12345678','refresh-token-12345678');
  const result=redeemHandoff(config,'https://qa.vendor.karstation.com',code);
  assert.equal(result.status,200);
  assert.equal(result.accessToken,'access-token-12345678');
  assert.ok(redeemSessionHandoff(config,code)===null);
});