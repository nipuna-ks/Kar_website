import {RECAPTCHA_SITE_KEY,RECAPTCHA_PROJECT_ID} from './src/recaptcha-config.mjs';
export function recaptchaReady(config) {
  return !!(config.publicOrigin && config.recaptchaApiKey && Number.isFinite(config.recaptchaMinScore) &&
    config.recaptchaMinScore>=0 && config.recaptchaMinScore<=1);
}
function tokenHostnameMatches(config,tokenHostname) {
  if (typeof tokenHostname!=='string') return false;
  const got=tokenHostname.toLowerCase();
  const expected=new URL(config.publicOrigin).hostname.toLowerCase();
  if (got===expected) return true;
  if (!config.localDev) return false;
  const local=new Set(['localhost','127.0.0.1','[::1]']);
  return local.has(got) && local.has(expected);
}
export async function assessRecaptcha(config,token,action,request,fetcher=fetch) {
  if (!recaptchaReady(config)) return 'unavailable';
  if (typeof token!=='string' || token.length<1 || token.length>8192 || /[\u0000-\u0020\u007f]/.test(token))
    return 'denied';
  try {
    const response=await fetcher('https://recaptchaenterprise.googleapis.com/v1/projects/'+RECAPTCHA_PROJECT_ID+'/assessments',{
      method:'POST',redirect:'error',signal:AbortSignal.timeout(10000),
      headers:{'Content-Type':'application/json','X-Goog-Api-Key':config.recaptchaApiKey},
      body:JSON.stringify({event:{token,siteKey:RECAPTCHA_SITE_KEY,expectedAction:action,
        userAgent:(request.headers.get('user-agent')||'').slice(0,512)}})
    });
    if (!response.ok) return 'unavailable';
    const assessment=await response.json(), properties=assessment.tokenProperties;
    if (properties?.valid!==true || properties.action!==action ||
        !tokenHostnameMatches(config,properties.hostname) ||
        !Number.isFinite(assessment.riskAnalysis?.score) || assessment.riskAnalysis.score<config.recaptchaMinScore ||
        assessment.riskAnalysis.score>1) return 'denied';
    return 'allowed';
  } catch { return 'unavailable'; }
}
