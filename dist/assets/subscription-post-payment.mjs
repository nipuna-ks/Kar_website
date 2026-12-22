import {readCheckoutSession} from './subscription-checkout-session.mjs';

export const subscriptionProvisionDoneKey='karstation-subscription-provision-done';

function sleep(ms) {
  return new Promise(resolve=>setTimeout(resolve,ms));
}

async function readError(response) {
  const data=await response.json().catch(()=>({}));
  return data?.error||data?.provisionError||`Request failed (${response.status})`;
}

function buildCompleteReturnBody(session) {
  const owner=session?.owner||{};
  return {
    payment:'success',
    email:owner.email?.trim()||'',
    firstName:owner.firstName?.trim()||'',
    lastName:owner.lastName?.trim()||'',
    phone:owner.phone?.trim()||'',
    planId:session?.plan||'',
    planName:session?.plan||'',
    amountUsd:session?.monthlyTotal,
    country:session?.countryName||'',
    countryCode:session?.country||''
  };
}

export async function finalizeSubscriptionAfterPayment(explicitEmail='') {
  const session=readCheckoutSession();
  const email=(explicitEmail||session?.owner?.email||'').trim().toLowerCase();
  if (!email) return {ok:false,error:'Checkout email is missing.'};
  const body={...buildCompleteReturnBody(session),email};
  let lastError='Subscription could not be finalized.';

  for (let attempt=0; attempt<4; attempt+=1) {
    try {
      const response=await fetch('/api/subscription/complete-return',{
        method:'POST',credentials:'same-origin',
        headers:{Accept:'application/json','Content-Type':'application/json'},
        body:JSON.stringify(body)
      });
      const data=await response.json().catch(()=>({}));
      if (response.ok) {
        if (data.credentialsEmailed===true) {
          try { sessionStorage.setItem(subscriptionProvisionDoneKey,'1'); } catch { /* ignore */ }
          return {ok:true,credentialsEmailed:true,vendorId:data.vendorId||'',provisioned:data.provisioned===true};
        }
        lastError=data.provisionError||'Vendor login credentials were not emailed.';
        if (data.paymentAccepted) return {ok:false,credentialsEmailed:false,provisionWarning:lastError,error:lastError};
      } else lastError=await readError(response);
    } catch (err) {
      lastError=err?.message||lastError;
    }
    await sleep(600+attempt*400);
  }

  try {
    const response=await fetch('/api/subscription/provision',{
      method:'POST',credentials:'same-origin',
      headers:{Accept:'application/json','Content-Type':'application/json'},
      body:JSON.stringify({email,force:true})
    });
    if (response.ok) {
      const data=await response.json().catch(()=>({}));
      if (data.credentialsEmailed===true) {
        try { sessionStorage.setItem(subscriptionProvisionDoneKey,'1'); } catch { /* ignore */ }
        return {ok:true,credentialsEmailed:true,vendorId:data.vendorId||'',provisioned:data.provisioned===true};
      }
      lastError='Vendor login credentials were not emailed.';
    } else lastError=await readError(response);
  } catch (err) {
    lastError=err?.message||lastError;
  }

  return {ok:false,error:lastError};
}

export function wasSubscriptionProvisionCompleted() {
  try { return sessionStorage.getItem(subscriptionProvisionDoneKey)==='1'; } catch { return false; }
}