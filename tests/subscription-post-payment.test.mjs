import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readConfig,createGateway} from '../gateway.mjs';
import {rememberPendingCheckout} from '../checkout-pending.mjs';

const config=readConfig({
  KARSTATION_LOCAL_DEV:'true',
  KARSTATION_PUBLIC_ORIGIN:'http://localhost:3000',
  KARSTATION_TERMS_URL:'http://localhost:3000/terms/',
  KARSTATION_PRIVACY_URL:'http://localhost:3000/privacy/',
  KARSTATION_LOOKUP_API_KEY:'test-key',
  KARSTATION_IDENTITY_LOOKUP_HOST:'qa.vendor.karstation.com',
  KARSTATION_IDENTITY_LOOKUP_PORT:'443'
});

function post(path,body,cookie='') {
  return new Request('http://localhost:3000/api/'+path,{
    method:'POST',
    headers:{'Content-Type':'application/json',Origin:'http://localhost:3000',...(cookie?{Cookie:cookie}:{})},
    body:JSON.stringify(body)
  });
}

test('complete-return provisions vendor and returns credentials flag',async()=>{
  rememberPendingCheckout('owner@example.com',{
    owner:{firstName:'A',lastName:'B',email:'owner@example.com',nic:'x'},
    plan:'Starter',users:1,country:'US',monthlyTotal:49
  });
  const gateway=createGateway(config,async(url,init)=>{
    if (url.includes('website-subscription-provision')) {
      assert.equal(JSON.parse(init.body).afterPayment,true);
      return Response.json({userId:'u1',username:'v_owner',credentialsEmailed:true,provisioned:true,vendorId:'vid'});
    }
    throw new Error('unexpected '+url);
  });
  const response=await gateway(post('subscription/complete-return',{
    payment:'success',email:'owner@example.com',firstName:'A',lastName:'B',amountUsd:49
  },'karstation-subscription-payment-email=owner%40example.com'));
  assert.equal(response.status,200);
  const data=await response.json();
  assert.equal(data.credentialsEmailed,true);
  assert.equal(data.paymentAccepted,true);
});

test('complete-return rejects failed payment flag',async()=>{
  const gateway=createGateway(config);
  const response=await gateway(post('subscription/complete-return',{payment:'failed',email:'a@b.com'}));
  assert.equal(response.status,400);
});

test('payments confirmed provisions vendor with website payment key',async()=>{
  rememberPendingCheckout('paid@example.com',{
    owner:{firstName:'P',lastName:'Aid',email:'paid@example.com',nic:'1'},
    plan:'Starter',users:1,country:'US',monthlyTotal:49
  });
  const gateway=createGateway(readConfig({
    KARSTATION_LOCAL_DEV:'true',
    KARSTATION_PUBLIC_ORIGIN:'http://localhost:3000',
    KARSTATION_PAYMENT_SERVICE_URL:'https://qa.vendor.karstation.com',
    KARSTATION_WEBSITE_PAYMENT_KEY:'website-secret',
    KARSTATION_LOOKUP_API_KEY:'test-key',
    KARSTATION_IDENTITY_LOOKUP_HOST:'qa.vendor.karstation.com',
    KARSTATION_IDENTITY_LOOKUP_PORT:'443'
  }),async(url)=>{
    if (url.includes('website-subscription-provision')) {
      return Response.json({credentialsEmailed:true,provisioned:true,userId:'u1',username:'ks1',vendorId:'V-1'});
    }
    throw Error('unexpected '+url);
  });
  const response=await gateway(new Request('http://localhost:3000/api/payments/confirmed',{
    method:'POST',
    headers:{'Content-Type':'application/json','X-Website-Payment-Key':'website-secret'},
    body:JSON.stringify({email:'paid@example.com',approved:true})
  }));
  assert.equal(response.status,204);
});

test('complete-return fails when identity omits vendorId',async()=>{
  rememberPendingCheckout('vendor@example.com',{
    owner:{firstName:'V',lastName:'Endor',email:'vendor@example.com',nic:'1'},
    plan:'Starter',users:1,country:'US',monthlyTotal:49
  });
  const gateway=createGateway(config,async(url)=>{
    if (url.includes('website-subscription-provision')) {
      return Response.json({userId:'u2',username:'ks_vendor',credentialsEmailed:true,provisioned:true});
    }
    throw new Error('unexpected '+url);
  });
  const response=await gateway(post('subscription/complete-return',{
    payment:'success',email:'vendor@example.com',firstName:'V',lastName:'Endor',amountUsd:49
  },'karstation-subscription-payment-email=vendor%40example.com'));
  assert.equal(response.status,200);
  const data=await response.json();
  assert.equal(data.credentialsEmailed,false);
  assert.ok(data.provisionError);
});