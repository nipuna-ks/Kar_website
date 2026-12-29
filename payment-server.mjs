import {calculatePrice} from './src/pricing.mjs';
import {lookupRegisteredVendor} from './auth-server.mjs';

function paymentServiceBase(config) {
  const base=(config.paymentServiceUrl||'').replace(/\/$/,'');
  if (/^https:\/\/[a-z0-9.-]+$/i.test(base)) return base;
  if (config.localDev && /^http:\/\/(?:127\.0\.0\.1|localhost)(?::\d+)?$/i.test(base)) return base;
  return '';
}

export function paymentReady(config) {
  if (paymentDevStubEnabled(config) && config.publicOrigin) return true;
  return !!(paymentServiceBase(config) && config.websitePaymentKey);
}

export function paymentDevStubEnabled(config) {
  return config.localDev && config.paymentDevStub===true;
}

function parseSiteOrigin(value) {
  try {
    const url=new URL(value);
    if (url.pathname!=='/' || url.search || url.hash) return null;
    const local=url.protocol==='http:' && ['localhost','127.0.0.1','[::1]'].includes(url.hostname);
    if (url.protocol!=='https:' && !local) return null;
    return url.origin;
  } catch { return null; }
}

export function paymentSuccessUrl(config) {
  const forced=(config.paymentSuccessUrl||'').trim();
  if (/^https:\/\/[a-z0-9.-]+\/account\/payment-success\/?$/i.test(forced) ||
      (config.localDev && /^http:\/\/(?:localhost|127\.0\.0\.1)(?::\d+)?\/account\/payment-success\/?$/i.test(forced)))
    return forced.replace(/\/?$/,'')+'/';
  const origin=parseSiteOrigin(config.paymentSuccessOrigin||config.publicOrigin||'');
  return origin ? origin+'/account/payment-success/' : '';
}

export function paymentPageUrlAllowed(paymentPageUrl,config) {
  let page;
  try { page=new URL(paymentPageUrl); } catch { return false; }
  if (paymentDevStubEnabled(config) && config.publicOrigin) {
    try {
      const local=new URL(config.publicOrigin);
      if (page.hostname===local.hostname &&
          (page.protocol==='http:' || page.protocol==='https:') &&
          page.pathname==='/api/payments/dev-redirect') return true;
    } catch { /* ignore */ }
  }
  const host=page.hostname.toLowerCase();
  return page.protocol==='https:' && (host==='paycorp.lk' || host.endsWith('.paycorp.lk'));
}

export function localPaymentDevUrl(config,query='') {
  const base=config.publicOrigin.replace(/\/$/,'')+'/api/payments/dev-redirect';
  return query ? base+(query.startsWith('?')?query:'?'+query) : base;
}

export async function postPaymentService(config,path,body,fetcher=fetch) {
  const base=paymentServiceBase(config);
  if (!base || !config.websitePaymentKey) return {configured:false};
  try {
    const response=await fetcher(base+path,{
      method:'POST',
      redirect:'error',
      signal:AbortSignal.timeout(30000),
      headers:{
        Accept:'application/json',
        'Content-Type':'application/json',
        'X-Website-Payment-Key':config.websitePaymentKey
      },
      body:JSON.stringify(body)
    });
    const data=await response.json().catch(()=>({}));
    return {configured:true,connected:true,status:response.status,data};
  } catch {
    return {configured:true,connected:false,status:0,data:{}};
  }
}

function lockMessage(retryAfterSeconds) {
  const seconds=Math.max(1,Number(retryAfterSeconds)||0);
  if (seconds>=86400) return 'Too many attempts. Please try again in 1 day.';
  if (seconds>=3600) return 'Too many attempts. Please try again in 1 hour.';
  const minutes=Math.max(1,Math.ceil(seconds/60));
  return minutes===1
    ? 'Too many attempts. Please try again in 1 minute.'
    : 'Too many attempts. Please try again in '+minutes+' minutes.';
}

function mapPaymentVendorResult(started) {
  const data=started.data||{};
  if (started.status===400) return {status:400,error:'Check the information entered and try again.'};
  if (started.status===429 || data.locked===true) {
    const retryAfterSeconds=Number(data.retryAfterSeconds)||0;
    return {status:429,error:lockMessage(retryAfterSeconds),exists:true,locked:true,retryAfterSeconds,lockStage:Number(data.lockStage)||0};
  }
  if (started.status<200 || started.status>=300)
    return {status:503,error:'The service is currently unavailable. Please try again later.'};
  if (data.exists===true)
    return {status:409,error:'This vendor is already registered.',exists:true,locked:false,retryAfterSeconds:0,lockStage:Number(data.lockStage)||0};
  return {status:200,exists:false,locked:false,retryAfterSeconds:0,lockStage:0};
}

async function identityVendorVerdict(config,email,fetcher) {
  const identity=await lookupRegisteredVendor(config,email,fetcher);
  if (!identity.configured) return null;
  if (!identity.available)
    return {status:503,error:'The service is currently unavailable. Please try again later.'};
  if (!identity.exists) return null;
  const recorded=await postPaymentService(config,'/api/v1/payment-service/vendors/validate-existing-vendor',{email,confirmedExisting:true},fetcher);
  if (!recorded.configured || !recorded.connected)
    return {status:503,error:'The service is currently unavailable. Please try again later.'};
  const mapped=mapPaymentVendorResult(recorded);
  if (mapped.status===200)
    return {status:409,error:'This vendor is already registered.',exists:true,locked:false,retryAfterSeconds:0,lockStage:0};
  return mapped;
}

export async function validateExistingVendor(config,email,fetcher=fetch) {
  const normalized=String(email||'').trim().toLowerCase();
  if (!normalized || normalized.length>254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized))
    return {status:400,error:'Check the information entered and try again.'};
  const started=await postPaymentService(config,'/api/v1/payment-service/vendors/validate-existing-vendor',{email:normalized},fetcher);
  if ((!started.configured || !started.connected) && paymentDevStubEnabled(config)) {
    const identityChecked=await identityVendorVerdict(config,normalized,fetcher);
    return identityChecked||{status:200,exists:false,locked:false,retryAfterSeconds:0,lockStage:0};
  }
  if (!started.configured) return {status:503,error:'This service is temporarily unavailable.'};
  if (!started.connected) return {status:503,error:'The service is currently unavailable. Please try again later.'};
  const mapped=mapPaymentVendorResult(started);
  if (mapped.status!==200) return mapped;
  const identityChecked=await identityVendorVerdict(config,normalized,fetcher);
  return identityChecked||mapped;
}

export function paymentCompleteRedirectAllowed(location,config) {
  let uri;
  try { uri=new URL(location); } catch { return false; }
  const path=uri.pathname.replace(/\/$/,'');
  if (path!=='/account/payment-success') return false;
  const host=uri.hostname.toLowerCase();
  const scheme=uri.protocol.toLowerCase();
  if (scheme==='https:' && (host==='karstation.com' || host.endsWith('.karstation.com'))) return true;
  if (scheme==='http:' && (host==='127.0.0.1' || host==='localhost')) return true;
  const site=parseSiteOrigin(config.paymentSuccessOrigin||config.publicOrigin||'');
  if (!site) return false;
  try {
    const origin=new URL(site);
    return origin.hostname.toLowerCase()===host && origin.protocol.toLowerCase()===scheme;
  } catch { return false; }
}

function normalizeCardSetupReturnQuery(search) {
  const params=new URLSearchParams(search);
  if (!params.has('session')) {
    const sessionId=params.get('session-id')||params.get('sessionId');
    if (sessionId) params.set('session',sessionId);
  }
  return params;
}

export function cardSetupReturnHasSession(search) {
  return normalizeCardSetupReturnQuery(search).has('session');
}

export function websitePaymentKeyMatches(request,config) {
  const presented=request.headers.get('X-Website-Payment-Key')||'';
  const expected=config.websitePaymentKey||'';
  if (!expected || presented.length!==expected.length) return false;
  let mismatch=0;
  for (let i=0;i<expected.length;i++) mismatch|=presented.charCodeAt(i)^expected.charCodeAt(i);
  return mismatch===0;
}

function paymentOutcomeFromRedirect(location) {
  try {
    const payment=new URL(location).searchParams.get('payment');
    return payment==='success'||payment==='failed'?payment:'';
  } catch { return ''; }
}

export async function handleCardSetupReturn(config,requestUrl,fetcher=fetch,afterSuccess) {
  const url=new URL(requestUrl);
  const failed=paymentSuccessUrl(config)+'?payment=failed';
  const params=normalizeCardSetupReturnQuery(url.search);
  if (!params.has('session')) return {redirect:failed,status:303};
  const base=paymentServiceBase(config);
  if (!base) return {status:503,body:'Payment is not configured.\n'};
  const complete=base+'/api/v1/payment-service/payments/card-setup/complete?'+params.toString();
  let response;
  try {
    response=await fetcher(complete,{redirect:'manual',signal:AbortSignal.timeout(45000)});
  } catch { return {redirect:failed,status:303}; }
  if (response.status<300 || response.status>=400) return {redirect:failed,status:303};
  const location=response.headers.get('Location')||'';
  if (!location || !paymentCompleteRedirectAllowed(location,config)) return {redirect:failed,status:303};
  const outcome=paymentOutcomeFromRedirect(location);
  if (outcome==='success' && typeof afterSuccess==='function') {
    try { await afterSuccess(); } catch (err) {
      if (config.localDev) console.error('[karstation] post-payment setup failed:',err?.message||err);
    }
  }
  const status=response.status===301?301:response.status===302?302:303;
  return {redirect:location,status};
}

export async function startSubscriptionCheckout(config,checkout,fetcher=fetch) {
  const email=checkout.owner.email;
  const discountVerified=!!checkout.code && checkout.country==='LK';
  const quoted=Number(checkout.monthlyTotal);
  const price=calculatePrice({plan:checkout.plan,users:checkout.users,country:checkout.country,discountVerified});
  const amountUsd=Number.isFinite(quoted) && quoted>0 ? quoted : price.monthlyTotalCents/100;
  if (paymentDevStubEnabled(config) && (!paymentServiceBase(config) || !config.websitePaymentKey)) {
    return localPaymentDevUrl(config,'flow=subscription-checkout&email='+encodeURIComponent(email)+
      '&amount='+encodeURIComponent('USD '+amountUsd.toFixed(2)));
  }
  if (!Number.isFinite(amountUsd) || amountUsd<=0 || amountUsd>100000)
    throw Error('The payment amount is not valid.');
  const successUrl=paymentSuccessUrl(config);
  if (!successUrl) throw Error('Payment success URL is not configured.');
  const base=paymentServiceBase(config);
  const localService=/^http:\/\/(?:127\.0\.0\.1|localhost)(?::\d+)?$/i.test(base);
  let vendorId=(config.subscriptionCheckoutVendorId||'').trim();
  if (!vendorId && localService) vendorId='dev-local';
  if (!vendorId || vendorId.length>64)
    throw Error('The account is not ready for payment. Set KARSTATION_SUBSCRIPTION_CHECKOUT_VENDOR_ID for this environment.');
  const started=await postPaymentService(config,'/api/v1/payment-service/payments/website-checkout',{
    vendorId,email,amountUsd,successUrl
  },fetcher);
  const paymentPageUrl=typeof started.data?.paymentPageUrl==='string'?started.data.paymentPageUrl:'';
  if (!started.configured) throw Error('Payment is not configured.');
  if (!started.connected || started.status<200 || started.status>=300 || !paymentPageUrl) {
    if (paymentDevStubEnabled(config))
      return localPaymentDevUrl(config,'flow=subscription-checkout&email='+encodeURIComponent(email));
    let message='The payment page could not be opened.';
    if (!started.connected && config.localDev)
      message+=' Start the payment service at '+base;
    else if (started.status===403)
      message+=' The website payment key was refused. Check KARSTATION_WEBSITE_PAYMENT_KEY.';
    else if (started.status>=400 && started.status<500 && typeof started.data?.message==='string' && started.data.message.trim())
      message+=' '+started.data.message.trim();
    throw Error(message);
  }
  if (!paymentPageUrlAllowed(paymentPageUrl,config)) throw Error('The payment page could not be opened.');
  return paymentPageUrl;
}