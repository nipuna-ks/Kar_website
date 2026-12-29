import test from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {readConfig,createGateway} from '../gateway.mjs';
import {rememberPendingCheckout} from '../checkout-pending.mjs';
import {paymentPageUrlAllowed,startSubscriptionCheckout,handleCardSetupReturn,paymentCompleteRedirectAllowed} from '../payment-server.mjs';

const baseConfig=readConfig({
  KARSTATION_LOCAL_DEV:'true',
  KARSTATION_PUBLIC_ORIGIN:'http://localhost:3000',
  KARSTATION_PAYMENT_SERVICE_URL:'http://127.0.0.1:7071',
  KARSTATION_WEBSITE_PAYMENT_KEY:'test-website-key',
  KARSTATION_PAYMENT_DEV_STUB:'true',
  KARSTATION_RECAPTCHA_API_KEY:'test-recaptcha-key'
});

test('payment page allowlist accepts Paycorp and local dev redirect',()=>{
  assert.ok(paymentPageUrlAllowed('https://checkout.paycorp.lk/pay/abc',baseConfig));
  assert.ok(paymentPageUrlAllowed('http://localhost:3000/api/payments/dev-redirect?flow=x',baseConfig));
  assert.equal(paymentPageUrlAllowed('https://evil.invalid/pay',baseConfig),false);
});

test('checkout prepares subscription payment step without opening Paycorp',async()=>{
  const gateway=createGateway(baseConfig,async(url,options)=>{
    if (url.includes('recaptchaenterprise.googleapis.com')) {
      const {event}=JSON.parse(options.body);
      return Response.json({tokenProperties:{valid:true,action:event.expectedAction,hostname:'localhost'},riskAnalysis:{score:0.9}});
    }
    if (String(url).includes('/vendors/validate-existing-vendor')) {
      return Response.json({exists:false,locked:false,retryAfterSeconds:0,lockStage:0});
    }
    throw Error('unexpected '+url);
  });
  const body={plan:'Growth',users:1,country:'LK',code:'',quoteId:'q1',
    owner:{firstName:'T',lastName:'U',email:'pay@invalid.test',phone:'1',nic:'1'},identityConsent:true,termsAccepted:true,
    recaptchaToken:randomUUID()};
  const response=await gateway(new Request('http://localhost:3000/api/subscriptions/checkout',{
    method:'POST',headers:{'Content-Type':'application/json',Origin:'http://localhost:3000'},body:JSON.stringify(body)
  }));
  const data=await response.json();
  assert.equal(response.status,200);
  assert.equal(data.nextUrl,'/account/subscription-payment/');
});

test('payment-start returns Paycorp URL from payment service',async()=>{
  const gateway=createGateway(baseConfig,async(url,options)=>{
    if (url.includes('/website-checkout')) {
      assert.equal(options.headers['X-Website-Payment-Key'],'test-website-key');
      return Response.json({paymentPageUrl:'https://secure.paycorp.lk/webcheckout/abc'});
    }
    throw Error('unexpected '+url);
  });
  rememberPendingCheckout('pay@invalid.test',{plan:'Growth',users:1,country:'LK',quoteId:'q1',
    owner:{firstName:'T',lastName:'U',email:'pay@invalid.test',nic:'1'},monthlyTotal:49});
  const response=await gateway(new Request('http://localhost:3000/api/subscriptions/payment-start',{
    method:'POST',headers:{'Content-Type':'application/json',Origin:'http://localhost:3000',
      Cookie:'karstation-subscription-payment-email=pay%40invalid.test'},
    body:'{}'
  }));
  const data=await response.json();
  assert.equal(response.status,200);
  assert.match(data.paymentPageUrl,/^https:\/\/secure\.paycorp\.lk\//);
});

test('card-setup-return proxies Paycorp query and redirects to payment success',async()=>{
  const config=readConfig({
    KARSTATION_LOCAL_DEV:'true',
    KARSTATION_PUBLIC_ORIGIN:'http://localhost:3000',
    KARSTATION_PAYMENT_SUCCESS_URL:'http://localhost:3000/account/payment-success/',
    KARSTATION_PAYMENT_SERVICE_URL:'https://qa.vendor.karstation.com'
  });
  const session='9efc22794a94ecfa5f0d252c0860186';
  const result=await handleCardSetupReturn(config,
    'http://localhost:3000/api/payments/card-setup-return?session-id='+session+'&state=abc&reqid=x',
    async url=>{
      assert.match(String(url),/card-setup\/complete/);
      assert.ok(String(url).includes('session='+session));
      return new Response(null,{status:302,headers:{Location:'http://localhost:3000/account/payment-success/?payment=success'}});
    });
  assert.equal(result.status,302);
  assert.equal(result.redirect,'http://localhost:3000/account/payment-success/?payment=success');
  assert.ok(paymentCompleteRedirectAllowed(result.redirect,config));
});

test('card-setup-return without session redirects to failed payment page',async()=>{
  const config=readConfig({KARSTATION_LOCAL_DEV:'true',KARSTATION_PUBLIC_ORIGIN:'http://localhost:3000',
    KARSTATION_PAYMENT_SUCCESS_URL:'http://localhost:3000/account/payment-success/'});
  const result=await handleCardSetupReturn(config,'http://localhost:3000/api/payments/card-setup-return?state=only',async()=>{
    throw Error('should not call payment service');
  });
  assert.equal(result.redirect,'http://localhost:3000/account/payment-success/?payment=failed');
});

test('payment service failure falls back to dev redirect stub',async()=>{
  const url=await startSubscriptionCheckout(baseConfig,{
    plan:'Growth',users:1,country:'US',code:'',
    owner:{email:'stub@invalid.test'}
  },async()=>{ throw Error('offline'); });
  assert.match(url,/dev-redirect/);
});