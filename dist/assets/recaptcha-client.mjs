import {RECAPTCHA_SITE_KEY,RECAPTCHA_ACTIONS} from './recaptcha-config.mjs';
export async function recaptchaToken(route) {
  const action=RECAPTCHA_ACTIONS[route];
  if (!action) return null;
  const enterprise=await new Promise((resolve,reject)=>{
    let finished=false;
    const timeout=setTimeout(()=>{
      finished=true;
      reject(Error('Security verification could not load. Please try again.'));
    },15000);
    const poll=()=>{
      if (finished) return;
      const api=globalThis.grecaptcha?.enterprise;
      if (api?.ready && api?.execute) {
        try { api.ready(()=>{if(!finished){finished=true;clearTimeout(timeout);resolve(api);}}); }
        catch { finished=true;clearTimeout(timeout);reject(Error('Security verification could not load. Please try again.')); }
        return;
      }
      setTimeout(poll,50);
    };
    poll();
  });
  let timeout;
  try {
    const token=await Promise.race([
      enterprise.execute(RECAPTCHA_SITE_KEY,{action}),
      new Promise((_,reject)=>{timeout=setTimeout(()=>reject(Error()),15000);})
    ]);
    if (typeof token!=='string' || !token) throw Error();
    return token;
  } catch { throw Error('Security verification failed. Please try again.'); }
  finally { clearTimeout(timeout); }
}
