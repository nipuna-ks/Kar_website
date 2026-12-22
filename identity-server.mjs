export function identityEndpoint(config,path,allowed) {
  const host=config.identityHost;
  const port=Number(config.identityPort);
  if (!host || !Number.isInteger(port) || port<1 || port>65535) return '';
  if (!allowed.test(path)) return '';
  const loopback=host==='127.0.0.1' || host==='localhost';
  const scheme=loopback?'http':'https';
  return `${scheme}://${host}:${port}${path}`;
}

export function identityConfigured(config) {
  return !!(identityEndpoint(config,config.identityProvisionPath,/^\/api\/v1\/identity-service\/public\/auth\/website-subscription-provision$/) &&
    config.lookupApiKey);
}

export async function identityPost(config,path,allowedRegex,body,fetcher=fetch,timeoutMs=25000) {
  const endpoint=identityEndpoint(config,path,allowedRegex);
  if (!endpoint || !config.lookupApiKey) return {configured:false};
  try {
    const response=await fetcher(endpoint,{
      method:'POST',redirect:'error',signal:AbortSignal.timeout(timeoutMs),
      headers:{Accept:'application/json','Content-Type':'application/json','X-Api-Key':config.lookupApiKey},
      body:JSON.stringify(body)
    });
    const data=await response.json().catch(()=>({}));
    return {configured:true,status:response.status,data};
  } catch {
    throw Error('identity request failed');
  }
}

function identityMessage(data) {
  if (typeof data?.message==='string' && data.message.trim()) return data.message.trim();
  if (Array.isArray(data?.errors)) {
    for (const err of data.errors) if (typeof err==='string' && err.trim()) return err.trim();
  }
  return '';
}

export async function provisionWebsiteSubscription(config,details,fetcher=fetch) {
  const path=config.identityProvisionPath;
  const allowed=/^\/api\/v1\/identity-service\/public\/auth\/website-subscription-provision$/;
  let response;
  try {
    response=await identityPost(config,path,allowed,{
      email:details.email,
      firstName:details.firstName,
      lastName:details.lastName,
      company:details.company,
      businessType:details.businessType||'',
      businessAddress:details.businessAddress||'',
      city:details.city||'',
      phone:details.phone||'',
      country:details.country,
      afterPayment:true
    },fetcher);
  } catch {
    return {ok:false,configured:true,error:'Vendor provisioning is temporarily unavailable.'};
  }
  if (!response.configured) return {ok:false,configured:false,error:'Identity is not configured.'};
  if (response.status<200 || response.status>=300) {
    let message=identityMessage(response.data)||'Vendor account could not be created.';
    if (response.status===503 && message.toLowerCase().includes('unavailable'))
      message='QA identity provisioning is temporarily unavailable. Retry from the success page in a moment.';
    return {ok:false,configured:true,error:message};
  }
  const data=response.data||{};
  const credentialsEmailed=data.credentialsEmailed===true;
  if (!credentialsEmailed) {
    return {ok:false,configured:true,error:'Vendor login credentials were not emailed. Check QA identity and notification services, then retry account setup.'};
  }
  const vendorId=typeof data.vendorId==='string'?data.vendorId:'';
  if (!vendorId) {
    return {ok:false,configured:true,error:'Vendor registration request was not created. Retry account setup in a moment.'};
  }
  return {
    ok:true,configured:true,credentialsEmailed:true,
    userId:typeof data.userId==='string'?data.userId:'',
    username:typeof data.username==='string'?data.username:'',
    vendorId,provisioned:data.provisioned===true
  };
}