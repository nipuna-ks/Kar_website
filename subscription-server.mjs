import {provisionWebsiteSubscription} from './identity-server.mjs';
import {isCountry,countryName} from './src/countries.mjs';
import {markCheckoutSubscribed,markVendorProvisioned,pendingCheckout} from './checkout-pending.mjs';

const emailRe=/^[^\s@]{1,64}@[^\s@]{1,190}$/;
function clip(value,max) {
  return typeof value==='string' && value.trim() && value.length<=max && !/[\u0000-\u001f\u007f]/.test(value) ? value.trim() : '';
}
function splitContact(name) {
  const parts=String(name||'').trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return {firstName:'',lastName:''};
  if (parts.length===1) return {firstName:parts[0],lastName:''};
  return {firstName:parts[0],lastName:parts.slice(1).join(' ')};
}

export function detailsFromCompleteReturn(body,pending) {
  const contact=splitContact(body.contactName||body.fullName||'');
  const owner=pending?.owner||{};
  const amount=Number(body.amountUsd ?? pending?.monthlyTotal ?? 0);
  const countryCode=pending?.country && isCountry(pending.country)?pending.country:'';
  const countryFromBody=clip(body.country,80);
  return {
    email:clip(String(body.email||owner.email||'').toLowerCase(),254),
    firstName:clip(body.firstName,100)||clip(owner.firstName,100)||clip(contact.firstName,80),
    lastName:clip(body.lastName,100)||clip(owner.lastName,100)||clip(contact.lastName,80),
    company:clip(body.company,120)||clip(body.businessName,120)||'',
    businessType:clip(body.businessType,80),
    businessAddress:clip(body.businessAddress,120),
    city:clip(body.city,80),
    phone:clip(body.phone,40)||clip(owner.phone,40),
    country:countryFromBody||(countryCode?countryName(countryCode,'en'):''),
    countryCode,
    plan:clip(body.planId,40)||clip(body.plan,40)||clip(pending?.plan,40),
    planName:clip(body.planName,80)||clip(pending?.plan,80),
    amountUsd:Number.isFinite(amount) && amount>0 ? amount : 0
  };
}

export function validateCompleteReturn(body,paymentEmailCookie='') {
  if (body?.payment!=='success') return {error:'Payment was not confirmed.'};
  const pending=pendingCheckout(body.email);
  const details=detailsFromCompleteReturn(body,pending);
  if (!emailRe.test(details.email)) return {error:'A valid email is required.'};
  const paymentEmail=clip(String(paymentEmailCookie||'').toLowerCase(),254);
  if (paymentEmail && paymentEmail!==details.email) return {error:'This checkout session could not be verified.'};
  if (!details.firstName || !details.lastName) return {error:'Contact name is required.'};
  if (!pending && !paymentEmail && details.amountUsd<=0)
    return {error:'No subscription checkout is pending for this account.'};
  return {details,pending};
}

export async function finalizePaidCheckout(config,email,body={},fetcher=fetch) {
  const normalized=clip(String(email||'').toLowerCase(),254);
  if (!emailRe.test(normalized)) return {ok:false,error:'A valid email is required.'};
  const pending=pendingCheckout(normalized);
  if (pending?.vendorProvisioned && body?.force!==true) {
    return {ok:true,credentialsEmailed:true,provisioned:true,alreadyProvisioned:true,vendorId:'',email:normalized};
  }
  const details=detailsFromCompleteReturn({payment:'success',email:normalized,...body},pending);
  if (!details.firstName || !details.lastName) {
    return {ok:false,error:'Checkout contact details were not found. Open the success page in the same browser or retry account setup.'};
  }
  if (details.amountUsd<=0) details.amountUsd=Number(body.amountUsd)||pending?.monthlyTotal||1;
  if (!details.company) details.company=details.firstName+' '+details.lastName;
  markCheckoutSubscribed(normalized);
  const provision=await provisionWebsiteSubscription(config,details,fetcher);
  if (!provision.ok) return {ok:false,error:provision.error||'Vendor provisioning failed.',email:normalized};
  markVendorProvisioned(normalized);
  return {
    ok:true,credentialsEmailed:true,provisioned:provision.provisioned===true,
    vendorId:provision.vendorId||'',username:provision.username||'',email:normalized
  };
}

export async function completeSubscriptionReturn(config,body,paymentEmailCookie='',fetcher=fetch) {
  const validation=validateCompleteReturn(body,paymentEmailCookie);
  if (validation.error) return {status:400,error:validation.error};
  const {details}=validation;
  const result=await finalizePaidCheckout(config,details.email,body,fetcher);
  if (!result.ok) {
    return {
      status:result.alreadyProvisioned?200:200,
      paymentAccepted:true,
      credentialsEmailed:false,
      provisionError:result.error||'Vendor provisioning failed.',
      vendorId:'',
      email:details.email,
      provisioned:false
    };
  }
  return {
    status:200,
    paymentAccepted:true,
    credentialsEmailed:true,
    provisioned:result.provisioned===true,
    vendorId:result.vendorId||'',
    email:details.email,
    provisionError:''
  };
}

export async function confirmWebsitePayment(config,body,fetcher=fetch) {
  const email=clip(String(body?.email||'').toLowerCase(),254);
  if (!emailRe.test(email) || body?.approved!==true) return {status:400,error:'Payment confirmation was refused.'};
  if (!pendingCheckout(email)) return {status:404,error:'The account was not found.'};
  const result=await finalizePaidCheckout(config,email,{},fetcher);
  if (!result.ok && config.localDev) console.error('[karstation] vendor provision after payment confirm:',result.error);
  return {status:204};
}

export async function provisionSubscription(config,body,paymentEmailCookie='',fetcher=fetch) {
  const email=clip(String(body?.email||paymentEmailCookie||'').toLowerCase(),254);
  if (!emailRe.test(email)) return {status:400,error:'A valid email is required.'};
  const pending=pendingCheckout(email);
  if (!pending?.subscribed) return {status:409,error:'Payment has not been confirmed yet.'};
  if (pending.vendorProvisioned && body?.force!==true) {
    return {status:200,provisioned:true,alreadyProvisioned:true,credentialsEmailed:true,email};
  }
  const result=await finalizePaidCheckout(config,email,{force:true},fetcher);
  if (!result.ok) return {status:502,error:result.error||'Vendor provisioning failed.'};
  return {status:200,credentialsEmailed:true,provisioned:result.provisioned===true,vendorId:result.vendorId||'',email};
}