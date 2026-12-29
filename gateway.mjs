import {randomUUID} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {RECAPTCHA_ACTIONS} from './src/recaptcha-config.mjs';
import {recaptchaReady,assessRecaptcha} from './recaptcha-server.mjs';
import {isCountry,edgeCountry} from './src/countries.mjs';
import {calculatePrice,verificationFeeCents} from './src/pricing.mjs';
import {createTranslator} from './translation-server.mjs';
import {paymentReady,paymentDevStubEnabled,paymentSuccessUrl,paymentPageUrlAllowed,startSubscriptionCheckout,handleCardSetupReturn,websitePaymentKeyMatches,validateExistingVendor} from './payment-server.mjs';
import {rememberPendingCheckout,pendingCheckout} from './checkout-pending.mjs';
import {completeSubscriptionReturn,provisionSubscription,confirmWebsitePayment,finalizePaidCheckout} from './subscription-server.mjs';
import {identityConfigured} from './identity-server.mjs';
import {authConfigured,credentialLogin,redeemHandoff,sessionAppOrigin} from './auth-server.mjs';
export const pages=new Set(['/','/network.html','/how-it-works.html','/value.html','/features/','/pricing/','/contact/','/solutions/','/resources/','/privacy/','/terms/','/account/','/account/login/','/account/reset/','/account/signup/','/account/subscription-payment/','/account/subscription-payment/gateway/','/account/payment-success/']);
const plans=new Set(['Starter','Growth','Enterprise']);
const cookieName='__Host-karstation_session';
function secureUrl(value,allowLocal=false) {
  try {
    const url=new URL(value);
    const local=allowLocal && url.protocol==='http:' && ['localhost','127.0.0.1','[::1]'].includes(url.hostname);
    if ((url.protocol!=='https:' && !local) || url.username || url.password) return null;
    return url;
  } catch { return null; }
}
function origin(value,allowLocal=false) {
  const u=secureUrl(value,allowLocal);
  return u && u.pathname==='/' && !u.search && !u.hash ? u.origin : null;
}
function localOriginsFor(publicOrigin,port) {
  const allowed=new Set();
  if (!publicOrigin) return allowed;
  allowed.add(publicOrigin);
  try {
    const u=new URL(publicOrigin);
    const host=u.hostname,p=u.port||port;
    if (host==='localhost') allowed.add(`http://127.0.0.1:${p}`);
    else if (host==='127.0.0.1') allowed.add(`http://localhost:${p}`);
  } catch { /* ignore */ }
  return allowed;
}
export function readConfig(env={}) {
  const port=String(env.PORT||3000);
  let publicOrigin=origin(env.KARSTATION_PUBLIC_ORIGIN,true);
  const apiOrigin=origin(env.KARSTATION_API_ORIGIN);
  const localDev=env.KARSTATION_LOCAL_DEV==='true' ||
    (!apiOrigin && !!publicOrigin?.startsWith('http://'));
  let termsUrl=secureUrl(env.KARSTATION_TERMS_URL)?.href || null;
  let privacyUrl=secureUrl(env.KARSTATION_PRIVACY_URL)?.href || null;
  const checkoutOrigins=new Set((env.KARSTATION_CHECKOUT_ORIGINS||'').split(',').map(s=>origin(s.trim())).filter(Boolean));
  if (localDev && publicOrigin) {
    const base=publicOrigin.replace(/\/$/,'');
    if (!termsUrl) termsUrl=secureUrl(base+'/terms/',true)?.href || null;
    if (!privacyUrl) privacyUrl=secureUrl(base+'/privacy/',true)?.href || null;
    if (!checkoutOrigins.size) checkoutOrigins.add(publicOrigin);
  }
  return {
    localDev,
    postOrigins:localOriginsFor(publicOrigin,port),
    apiOrigin:apiOrigin!==publicOrigin?apiOrigin:null,
    publicOrigin,
    termsUrl,
    privacyUrl,
    appOrigin:origin(env.KARSTATION_APP_ORIGIN),
    checkoutOrigins,
    apiToken:env.KARSTATION_API_TOKEN||'',
    recaptchaApiKey:env.KARSTATION_RECAPTCHA_API_KEY||'',
    translationApiKey:env.KARSTATION_TRANSLATION_API_KEY||'',
    recaptchaMinScore:env.KARSTATION_RECAPTCHA_MIN_SCORE ? Number(env.KARSTATION_RECAPTCHA_MIN_SCORE) : 0.5,
    liveReload:env.KARSTATION_DEV_LIVE_RELOAD==='true',
    devReloadFile:env.DEV_RELOAD_FILE||'',
    paymentServiceUrl:env.KARSTATION_PAYMENT_SERVICE_URL||env.PAYMENT_SERVICE_URL||'',
    websitePaymentKey:env.KARSTATION_WEBSITE_PAYMENT_KEY||env.WEBSITE_PAYMENT_KEY||'',
    paymentSuccessOrigin:env.KARSTATION_PAYMENT_SUCCESS_ORIGIN||env.PAYMENT_SUCCESS_ORIGIN||'',
    paymentSuccessUrl:env.KARSTATION_PAYMENT_SUCCESS_URL||env.WEBSITE_CHECKOUT_SUCCESS_URL||'',
    subscriptionCheckoutVendorId:env.KARSTATION_SUBSCRIPTION_CHECKOUT_VENDOR_ID||env.SUBSCRIPTION_CHECKOUT_VENDOR_ID||'',
    paymentDevStub:env.KARSTATION_PAYMENT_DEV_STUB==='true' || env.PAYMENT_DEV_STUB==='true',
    lookupApiKey:env.KARSTATION_LOOKUP_API_KEY||env.KAR_LOOKUP_API_KEY||'',
    identityHost:env.KARSTATION_IDENTITY_LOOKUP_HOST||env.IDENTITY_LOOKUP_HOST||'',
    identityPort:String(env.KARSTATION_IDENTITY_LOOKUP_PORT||env.IDENTITY_LOOKUP_PORT||'443'),
    identityProvisionPath:env.KARSTATION_IDENTITY_WEBSITE_SUBSCRIPTION_PROVISION_PATH||
      env.IDENTITY_WEBSITE_SUBSCRIPTION_PROVISION_PATH||
      '/api/v1/identity-service/public/auth/website-subscription-provision',
    identityLookupPath:env.KARSTATION_IDENTITY_LOOKUP_PATH||env.IDENTITY_LOOKUP_PATH||
      '/api/v1/identity-service/public/users/lookup',
    identityLoginPath:env.KARSTATION_IDENTITY_LOGIN_PATH||env.IDENTITY_LOGIN_PATH||
      '/api/v1/identity-service/public/auth/login',
    sessionAppOrigin:env.KARSTATION_SESSION_APP_ORIGIN||env.SESSION_APP_ORIGIN||'',
    sessionHandoffSecret:env.KARSTATION_SESSION_HANDOFF_SECRET||''
  };
}
function sessionHandoffCors(config) {
  const origin=sessionAppOrigin(config);
  return origin?{
    'Access-Control-Allow-Origin':origin,
    'Access-Control-Allow-Methods':'POST, OPTIONS',
    'Access-Control-Allow-Headers':'content-type',
    'Vary':'Origin'
  }:{};
}
function checkoutDestination(value,config) {
  if (typeof value!=='string' || value.length>2048) return null;
  if (paymentPageUrlAllowed(value,config)) return value;
  return safeDestination(value,config,'checkout');
}
function safeDestination(value,config,kind) {
  if (typeof value!=='string' || value.length>2048) return null;
  if (kind==='app' && value==='/account/') return value;
  const url=secureUrl(value,config.localDev && kind==='checkout');
  if (!url) return null;
  if (kind==='checkout' && config.checkoutOrigins.has(url.origin)) return url.href;
  if (kind==='app' && config.appOrigin===url.origin) return url.href;
  return null;
}
const str=(v,max)=>typeof v==='string' && v.trim().length>0 && v.length<=max && !/[\u0000-\u001f\u007f]/.test(v);
const email=v=>str(v,254) && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
function selection(d) {
  if (!plans.has(d.plan) || !Number.isInteger(d.users) || d.users<1 || d.users>10000 ||
      !isCountry(d.country) ||
      typeof d.code!=='string' || d.code.length>80 || /[\u0000-\u001f\u007f]/.test(d.code)) return null;
  return {plan:d.plan,users:d.users,country:d.country,code:d.code.trim()};
}
function payload(route,d) {
  if (route==='auth/login') return email(d.email) && str(d.password,1024) ? {email:d.email.trim(),password:d.password} : null;
  if (route==='auth/reset') return email(d.email) ? {email:d.email.trim()} : null;
  if (route==='auth/logout') return {};
  if (route==='subscriptions/quote') return selection(d);
  if (route==='subscriptions/validate-vendor') return email(d.email) ? {email:d.email.trim()} : null;
  if (route==='subscriptions/checkout') {
    const s=selection(d), o=d.owner;
    if (!s || !str(d.quoteId,256) || !o || !str(o.firstName,100) || !str(o.lastName,100) ||
        !email(o.email) || !str(o.phone,40) || !str(o.nic,40) || d.identityConsent!==true || d.termsAccepted!==true) return null;
    return {...s,quoteId:d.quoteId,owner:{firstName:o.firstName.trim(),lastName:o.lastName.trim(),
      email:o.email.trim(),phone:o.phone.trim(),nic:o.nic.trim()},identityConsent:true,termsAccepted:true};
  }
  return null;
}
async function boundedJson(message,limit) {
  const reader=message.body?.getReader();
  if (!reader) throw Error('empty');
  let size=0; const chunks=[];
  while (true) {
    const {done,value}=await reader.read();
    if (done) break;
    size+=value.byteLength;
    if (size>limit) { await reader.cancel(); throw Error('too large'); }
    chunks.push(value);
  }
  const bytes=new Uint8Array(size); let offset=0;
  for (const chunk of chunks) { bytes.set(chunk,offset); offset+=chunk.byteLength; }
  return JSON.parse(new TextDecoder().decode(bytes));
}
function json(status,data,extra={}) {
  return Response.json(data,{status,headers:{'Cache-Control':'no-store',...extra}});
}
function htmlTopRedirect(location) {
  const safe=String(location).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;');
  const html=`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta http-equiv="refresh" content="0;url=${safe}">
<title>Redirecting…</title><script>window.top.location.replace(${JSON.stringify(location)});</script></head>
<body><p>Redirecting after payment… <a href="${safe}">Continue</a></p></body></html>`;
  return new Response(html,{status:200,headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'}});
}
function sessionCookie(request) {
  return (request.headers.get('cookie')||'').split(';').map(s=>s.trim())
    .find(s=>s.startsWith(cookieName+'=') && /^[\x21-\x3a\x3c-\x7e]+$/.test(s)) || '';
}
const paymentEmailCookieName='karstation-subscription-payment-email';
function readPaymentEmailCookie(request) {
  const part=(request.headers.get('cookie')||'').split(';').map(s=>s.trim())
    .find(s=>s.startsWith(paymentEmailCookieName+'='));
  if (!part) return '';
  try { return decodeURIComponent(part.slice(paymentEmailCookieName.length+1)); } catch { return ''; }
}
function paymentEmailSetCookie(email,config) {
  const secure=config.localDev?'':'; Secure';
  return {'Set-Cookie':`${paymentEmailCookieName}=${encodeURIComponent(email)}; Path=/; HttpOnly; SameSite=Lax${secure}`};
}
function relayCookie(response) {
  const cookies=response.headers.getSetCookie?.() || [response.headers.get('set-cookie')||''];
  for (const raw of cookies) {
    const match=raw.match(/^__Host-karstation_session=([A-Za-z0-9._~%+\/-]*={0,2})(?:;|$)/);
    if (!match) continue;
    const age=raw.match(/(?:^|;)\s*Max-Age=(\d+)/i);
    const maxAge=age?'; Max-Age='+Math.min(Number(age[1]),2592000):'';
    return {'Set-Cookie':cookieName+'='+match[1]+'; Path=/; Secure; HttpOnly; SameSite=Lax'+maxAge};
  }
  return {};
}
export function secureResponse(response,config) {
  const headers=new Headers(response.headers);
  headers.set('X-Content-Type-Options','nosniff');
  headers.set('X-Frame-Options','DENY');
  headers.set('Referrer-Policy','strict-origin-when-cross-origin');
  headers.set('Permissions-Policy','camera=(), microphone=(), geolocation=()');
  headers.set('Content-Security-Policy',"default-src 'self'; script-src 'self' https://www.google.com/recaptcha/ https://www.gstatic.com/recaptcha/; frame-src 'self' https://www.google.com/recaptcha/ https://recaptcha.google.com/recaptcha/ https://paycorp.lk https://*.paycorp.lk; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; connect-src 'self' https://www.google.com/recaptcha/; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self' https://paycorp.lk https://*.paycorp.lk");
  if (config.publicOrigin?.startsWith('https:')) headers.set('Strict-Transport-Security','max-age=31536000');
  return new Response(response.body,{status:response.status,statusText:response.statusText,headers});
}
export function createGateway(config,fetcher=fetch) {
  const rates=new Map();
  const translationRates=new Map();
  const translate=createTranslator(config.translationApiKey,fetcher);
  const configured=config.localDev ? !!config.publicOrigin : !!(config.apiOrigin && config.publicOrigin);
  const paymentConfigured=paymentReady(config);
  const captchaConfigured=recaptchaReady(config);
  const checkoutReady=config.termsUrl && config.privacyUrl && (config.checkoutOrigins.size || paymentConfigured);
  const checkoutConfigured=config.localDev ? !!(configured && checkoutReady && (paymentConfigured || captchaConfigured)) :
    !!((configured || paymentConfigured) && captchaConfigured && checkoutReady && (paymentConfigured || config.apiOrigin));
  return async function gateway(request,rateKey='unknown',trustedCountry='') {
    const path=new URL(request.url).pathname;
    if (path==='/api/auth/session-handoff') {
      const cors=sessionHandoffCors(config);
      if (!authConfigured(config)) {
        return json(503,{error:'Sign-in is temporarily unavailable.'},{...cors});
      }
      if (request.method==='OPTIONS') {
        return new Response(null,{status:204,headers:{'Cache-Control':'no-store',...cors}});
      }
      if (request.method!=='POST') return json(405,{error:'Not found.'},{...cors});
      let body;
      try {
        const raw=await request.text();
        if (raw.length>256) return json(413,{error:'Sign-in was refused.'},{...cors});
        body=JSON.parse(raw);
      } catch { return json(400,{error:'Sign-in was refused.'},{...cors}); }
      const code=typeof body?.handoff==='string'?body.handoff:'';
      const result=redeemHandoff(config,request.headers.get('Origin')||'',code);
      if (result.error) return json(result.status||401,{error:result.error},{...cors});
      return json(200,{accessToken:result.accessToken,refreshToken:result.refreshToken},{...cors});
    }
    if (path==='/api/payments/confirmed' && request.method==='POST') {
      if (!paymentConfigured || !websitePaymentKeyMatches(request,config))
        return json(403,{error:'Payment confirmation was refused.'});
      let body;
      try {
        const raw=await request.text();
        if (raw.length>4096) return json(413,{error:'Payment confirmation was refused.'});
        body=JSON.parse(raw);
      } catch { return json(400,{error:'Payment confirmation was refused.'}); }
      const result=await confirmWebsitePayment(config,body,fetcher);
      if (result.error) return json(result.status||502,{error:result.error});
      return new Response(null,{status:204,headers:{'Cache-Control':'no-store'}});
    }
    if (path==='/api/payments/card-setup-return' && (request.method==='GET' || request.method==='HEAD')) {
      const checkoutEmail=readPaymentEmailCookie(request).trim().toLowerCase();
      const result=await handleCardSetupReturn(config,request.url,fetcher,async()=>{
        if (!checkoutEmail || !identityConfigured(config)) return;
        const outcome=await finalizePaidCheckout(config,checkoutEmail,{},fetcher);
        if (!outcome.ok && config.localDev) console.error('[karstation] vendor setup on Paycorp return:',outcome.error);
      });
      if (result.body) {
        return new Response(result.body,{status:result.status||503,
          headers:{'Content-Type':'text/plain; charset=utf-8','Cache-Control':'no-store'}});
      }
      if (result.redirect) return htmlTopRedirect(result.redirect);
      return new Response('Payment return failed.\n',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8','Cache-Control':'no-store'}});
    }
    if (path==='/api/payments/dev-redirect' && request.method==='GET' && paymentDevStubEnabled(config)) {
      const url=new URL(request.url);
      const action=url.searchParams.get('action');
      if (action!=='complete' && action!=='failed') {
        const esc=value=>String(value).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
        const email=esc(url.searchParams.get('email')||'');
        const amount=esc(url.searchParams.get('amount')||'');
        const flow=encodeURIComponent(url.searchParams.get('flow')||'');
        const complete=esc(url.pathname+'?action=complete&flow='+flow);
        const failed=esc(url.pathname+'?action=failed&flow='+flow);
        const html=`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Secure checkout</title><link rel="stylesheet" href="/assets/forms.css"><link rel="stylesheet" href="/assets/styles.css"></head>
<body><main class="container inner-page" style="max-width:520px;margin:2rem auto"><section class="form-panel">
<h1>Secure checkout</h1><p>Development payment screen. Connect QA credentials for live Paycorp.</p>
<dl class="example-details"><dt>Email</dt><dd>${email}</dd><dt>Amount</dt><dd>${amount}</dd></dl>
<p><a class="button primary" href="${complete}">Pay now</a> <a class="button secondary" href="${failed}">Simulate failure</a></p>
</section></main></body></html>`;
        return new Response(html,{headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'}});
      }
      const success=paymentSuccessUrl(config);
      const outcome=action==='failed'?'failed':'success';
      if (outcome==='success') {
        const checkoutEmail=readPaymentEmailCookie(request).trim().toLowerCase();
        if (checkoutEmail && identityConfigured(config)) {
          const setup=await finalizePaidCheckout(config,checkoutEmail,{},fetcher);
          if (!setup.ok && config.localDev) console.error('[karstation] dev payment setup:',setup.error);
        }
      }
      return Response.redirect(success+'?payment='+outcome,303);
    }
    if (path==='/api/dev-reload' && request.method==='GET' && config.liveReload && config.devReloadFile)
      return new Response(await readFile(config.devReloadFile,'utf8').catch(()=>'0'),
        {headers:{'Cache-Control':'no-store','Content-Type':'text/plain; charset=utf-8'}});
    if (path==='/api/config' && request.method==='GET') {
      const authReady=authConfigured(config);
      return json(200,{backendConfigured:configured||paymentConfigured||authReady,recaptchaConfigured:captchaConfigured,
        checkoutConfigured,paymentConfigured,identityConfigured:identityConfigured(config),
        authConfigured:authReady,localDev:config.localDev,
        translationConfigured:!!config.translationApiKey,country:edgeCountry(trustedCountry),
        termsUrl:config.termsUrl,privacyUrl:config.privacyUrl});
    }
    if (path==='/api/locale' && request.method==='GET') {
      if (!config.translationApiKey) return json(503,{error:'Translation is unavailable.'});
      const now=Date.now(), bucket=translationRates.get(rateKey);
      if (!bucket || now-bucket.start>60000) translationRates.set(rateKey,{start:now,count:1});
      else if (++bucket.count>30) return json(429,{error:'Too many requests.'});
      if (translationRates.size>10000) for (const [key,value] of translationRates) if (now-value.start>60000) translationRates.delete(key);
      try { return json(200,{messages:await translate(new URL(request.url).searchParams.get('language'))}); }
      catch { return json(503,{error:'Translation is unavailable.'}); }
    }
    const route=path.startsWith('/api/')?path.slice(5):'';
    const isGet=route==='auth/session' && request.method==='GET';
    const isPost=['auth/login','auth/logout','auth/reset','subscriptions/quote','subscriptions/checkout','subscriptions/payment-start','subscriptions/validate-vendor'].includes(route) && request.method==='POST';
    const isSubscriptionPost=['subscription/complete-return','subscription/provision'].includes(route) && request.method==='POST';
    if (!isGet && !isPost && !isSubscriptionPost) return json(404,{error:'Not found.'});
    const subscriptionApi=configured||config.localDev||paymentConfigured;
    const authReady=authConfigured(config);
    if (route.startsWith('auth/') && !configured && !authReady)
      return json(503,{error:'This service is temporarily unavailable.'});
    if ((route.startsWith('subscriptions/') && !subscriptionApi) || (route==='subscriptions/checkout' && !checkoutConfigured))
      return json(503,{error:'This service is temporarily unavailable.'});
    if (route==='subscriptions/payment-start' && (!paymentConfigured || !checkoutConfigured))
      return json(503,{error:'This service is temporarily unavailable.'});
    const skipLocalCaptcha=config.localDev && (route==='subscriptions/checkout' || route==='subscriptions/validate-vendor') && !paymentConfigured;
    if (RECAPTCHA_ACTIONS[route] && !captchaConfigured && !skipLocalCaptcha)
      return json(503,{error:'Security verification is currently unavailable.'});
    if (isPost || isSubscriptionPost) {
      const originHeader=request.headers.get('origin');
      if (originHeader!==config.publicOrigin && !config.postOrigins.has(originHeader))
        return json(403,{error:'Request rejected.'});
    }
    if (isSubscriptionPost) {
      if (!subscriptionApi) return json(503,{error:'This service is temporarily unavailable.'});
      let body;
      try {
        if (!(request.headers.get('content-type')||'').toLowerCase().startsWith('application/json')) throw Error();
        body=await boundedJson(request,16384);
        if (!body || typeof body!=='object' || Array.isArray(body)) throw Error();
      } catch { return json(400,{error:'Invalid request.'}); }
      const paymentEmail=readPaymentEmailCookie(request);
      if (route==='subscription/complete-return') {
        const result=await completeSubscriptionReturn(config,body,paymentEmail,fetcher);
        if (result.error) return json(result.status||400,{error:result.error});
        return json(result.status||200,{
          paymentAccepted:result.paymentAccepted===true,
          credentialsEmailed:result.credentialsEmailed===true,
          provisioned:result.provisioned===true,
          vendorId:result.vendorId||'',
          email:result.email||'',
          provisionError:result.provisionError||''
        });
      }
      const result=await provisionSubscription(config,body,paymentEmail,fetcher);
      if (result.error) return json(result.status||502,{error:result.error});
      return json(result.status||200,{
        provisioned:result.provisioned===true,
        credentialsEmailed:result.credentialsEmailed===true,
        alreadyProvisioned:result.alreadyProvisioned===true,
        vendorId:result.vendorId||'',
        email:result.email||''
      });
    }
    if (route==='subscriptions/payment-start' && request.method==='POST' && paymentConfigured) {
      const email=readPaymentEmailCookie(request).trim().toLowerCase();
      const pending=pendingCheckout(email);
      if (!pending?.owner?.email || pending.owner.email.toLowerCase()!==email) {
        return json(403,{error:'This checkout session could not be verified.'});
      }
      try {
        const paymentPageUrl=await startSubscriptionCheckout(config,{
          owner:pending.owner,plan:pending.plan,users:pending.users,country:pending.country,
          code:pending.code||'',monthlyTotal:pending.monthlyTotal
        },fetcher);
        return json(200,{paymentPageUrl});
      } catch (err) {
        return json(502,{error:err?.message||'The payment page could not be opened.'});
      }
    }
    if (isPost && ['auth/login','auth/reset'].includes(route)) {
      const now=Date.now(), bucket=rates.get(rateKey);
      if (!bucket || now-bucket.start>60000) rates.set(rateKey,{start:now,count:1});
      else if (++bucket.count>30) return json(429,{error:'Too many requests. Please try again later.'});
      if (rates.size>10000) for (const [k,v] of rates) if (now-v.start>60000) rates.delete(k);
    }
    let data;
    if (isPost) {
      try {
        if (!(request.headers.get('content-type')||'').toLowerCase().startsWith('application/json')) throw Error();
        const d=await boundedJson(request,16384);
        if (!d || typeof d!=='object' || Array.isArray(d)) throw Error();
        data=payload(route,d);
        if (data && RECAPTCHA_ACTIONS[route] && !skipLocalCaptcha) {
          const verdict=await assessRecaptcha(config,d.recaptchaToken,RECAPTCHA_ACTIONS[route],request,fetcher);
          if (verdict==='unavailable') return json(503,{error:'Security verification is currently unavailable. Please try again later.'});
          if (verdict!=='allowed') return json(403,{error:'Security verification was unsuccessful. Please try again.'});
        }
      } catch { return json(400,{error:'Invalid request.'}); }
      if (!data) return json(400,{error:'Check the information entered and try again.'});
    }
    if (route==='auth/login' && authReady) {
      const result=await credentialLogin(config,data.email,data.password,fetcher);
      if (result.error) return json(result.status||401,{error:result.error});
      return json(200,{
        subscribed:result.subscribed===true,
        email:result.email||data.email,
        sessionUrl:result.sessionUrl||'',
        redirectTo:result.redirectTo||'/account/'
      });
    }
    if (route==='auth/reset' && authReady) return json(200,{accepted:true});
    if (config.localDev && route==='subscriptions/quote') {
      const codeValid=!!data.code && data.country==='LK';
      const discountApplied=codeValid;
      const price=calculatePrice({...data,discountVerified:discountApplied});
      return json(200,{quoteId:randomUUID(),currency:'USD',monthlyTotal:price.monthlyTotalCents/100,
        verificationFee:verificationFeeCents/100,codeValid,discountApplied,...price});
    }
    if (route==='subscriptions/validate-vendor') {
      const checked=await validateExistingVendor(config,data.email,fetcher);
      if (checked.error) return json(checked.status,{error:checked.error,exists:checked.exists===true,locked:checked.locked===true,retryAfterSeconds:checked.retryAfterSeconds||0,lockStage:checked.lockStage||0});
      return json(200,{exists:false,locked:false,retryAfterSeconds:0,lockStage:0});
    }
    if (route==='subscriptions/checkout' && paymentConfigured) {
      try {
        const checked=await validateExistingVendor(config,data.owner.email,fetcher);
        if (checked.error) return json(checked.status,{error:checked.error,exists:checked.exists===true,locked:checked.locked===true,retryAfterSeconds:checked.retryAfterSeconds||0,lockStage:checked.lockStage||0});
        const codeValid=!!data.code && data.country==='LK';
        const price=calculatePrice({...data,discountVerified:codeValid});
        rememberPendingCheckout(data.owner.email,{...data,monthlyTotal:price.monthlyTotalCents/100});
        return json(200,{nextUrl:'/account/subscription-payment/'},paymentEmailSetCookie(data.owner.email,config));
      } catch (err) {
        return json(502,{error:err?.message||'Checkout could not be prepared.'});
      }
    }
    const headers={'Accept':'application/json'};
    if (isPost) headers['Content-Type']='application/json';
    if (config.apiToken) headers.Authorization='Bearer '+config.apiToken;
    const cookie=sessionCookie(request);
    if (cookie) headers.Cookie=cookie;
    if (!config.apiOrigin) {
      return json(503,{error:'The service is currently unavailable. Please try again later.'});
    }
    let response,result;
    try {
      response=await fetcher(config.apiOrigin+'/api/'+route,{
        method:isGet?'GET':'POST',headers,body:isPost?JSON.stringify(data):undefined,
        redirect:'error',signal:AbortSignal.timeout(15000)
      });
      if (route==='auth/session' && response.status===401) return json(200,{authenticated:false});
      if (!response.ok) {
        if (route==='auth/reset') return json(200,{accepted:true});
        const message=route==='auth/login'?'Email or password could not be verified.':
          route==='subscriptions/quote'?'A quote could not be obtained. Check your details and try again.':
          'The service is currently unavailable. Please try again later.';
        return json(response.status===401?401:502,{error:message});
      }
      result=await boundedJson(response,65536);
    } catch { return json(502,{error:'The service is currently unavailable. Please try again later.'}); }
    if (route==='subscriptions/quote') {
      if (!str(result.quoteId,256) || result.currency!=='USD' || !Number.isFinite(result.monthlyTotal) ||
          result.monthlyTotal<0 || result.monthlyTotal>1e9 || result.verificationFee!==0.15 ||
          typeof result.codeValid!=='boolean') return json(502,{error:'The quote could not be verified.'});
      // Fair Trade Auto eligibility in the approved reference schedule is Sri Lanka only.
      if (data.code && result.codeValid && data.country!=='LK') return json(502,{error:'The discount could not be verified.'});
      const discountApplied=!!data.code && result.codeValid===true;
      if ((result.discountApplied===true)!==discountApplied) return json(502,{error:'The discount could not be verified.'});
      const price=calculatePrice({...data,discountVerified:discountApplied});
      if (Math.round(result.monthlyTotal*100)!==price.monthlyTotalCents ||
          Math.abs(result.monthlyTotal*100-price.monthlyTotalCents)>0.00001)
        return json(502,{error:'The quote does not match the current pricing rules.'});
      return json(200,{quoteId:result.quoteId,currency:'USD',monthlyTotal:price.monthlyTotalCents/100,
        verificationFee:verificationFeeCents/100,codeValid:result.codeValid,discountApplied,...price});
    }
    if (route==='subscriptions/checkout') {
      const checkoutUrl=checkoutDestination(result.checkoutUrl,config);
      return checkoutUrl?json(200,{checkoutUrl}):json(502,{error:'Checkout could not be verified.'});
    }
    if (route==='auth/login') {
      const redirectTo=result.redirectTo?safeDestination(result.redirectTo,config,'app'):'/account/';
      if (!redirectTo) return json(502,{error:'Account access could not be verified.'});
      return json(200,{redirectTo},relayCookie(response));
    }
    if (route==='auth/logout')
      return json(200,{signedOut:true},{'Set-Cookie':cookieName+'=; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=0'});
    if (route==='auth/reset') return json(200,{accepted:true});
    if (route==='auth/session') return json(200,{authenticated:result.authenticated===true,
      displayName:str(result.displayName,100)?result.displayName:'',appUrl:safeDestination(result.appUrl,config,'app')});
    return json(404,{error:'Not found.'});
  };
}
