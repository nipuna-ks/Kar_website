import {createInterface} from 'node:readline/promises';
import {stdin,stdout} from 'node:process';
import {access,writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import path from 'node:path';

function httpsUrl(value,originOnly=false) {
  let u;
  try { u=new URL(value); } catch { throw Error('Enter a valid HTTPS URL.'); }
  if(u.protocol!=='https:' || u.username || u.password || u.hash ||
     (originOnly && (u.pathname!=='/' || u.search))) throw Error('Enter a valid HTTPS '+(originOnly?'origin.':'URL.'));
  return originOnly?u.origin:u.href;
}
export function createConfigs(input) {
  const name=input.name.trim();
  if(!/^[a-z0-9][a-z0-9-]{0,61}[a-z0-9]$/.test(name)) throw Error('Use a unique lowercase Worker name with letters, digits or hyphens.');
  const publicOrigin=httpsUrl(input.domain,true), host=new URL(publicOrigin).hostname;
  if(new URL(publicOrigin).port || !host.includes('.') || host.endsWith('.chatgpt.site') || host==='chatgpt.site' || host.endsWith('.workers.dev') ||
     host.split('.').every(part=>/^[0-9]+$/.test(part)))
    throw Error('Use a custom domain you control in Cloudflare. ChatGPT Sites domains cannot be claimed by a Worker.');
  const apiOrigin=httpsUrl(input.api,true);
  if(apiOrigin===publicOrigin) throw Error('The production API must use a separate origin.');
  const terms=httpsUrl(input.terms), privacy=httpsUrl(input.privacy);
  const checkout=input.checkout.split(',').map(s=>httpsUrl(s.trim(),true)).join(',');
  const vars={KARSTATION_PUBLIC_ORIGIN:publicOrigin,KARSTATION_API_ORIGIN:apiOrigin,
    KARSTATION_TERMS_URL:terms,KARSTATION_PRIVACY_URL:privacy,KARSTATION_CHECKOUT_ORIGINS:checkout,
    KARSTATION_RECAPTCHA_MIN_SCORE:'0.5'};
  if(input.app?.trim()) vars.KARSTATION_APP_ORIGIN=httpsUrl(input.app.trim(),true);
  const base={name,main:'worker.mjs',compatibility_date:'2026-12-18',
    assets:{directory:'./dist',binding:'ASSETS',run_worker_first:true},vars};
  return {staging:{...base,workers_dev:true},production:{...base,workers_dev:false,
    routes:[{pattern:host,custom_domain:true}]}};
}
if(process.argv[1] && path.resolve(process.argv[1])===fileURLToPath(import.meta.url)) {
  const root=path.dirname(fileURLToPath(import.meta.url));
  const files=['wrangler.staging.jsonc','wrangler.production.jsonc'].map(n=>path.join(root,n));
  const exists=await Promise.all(files.map(f=>access(f).then(()=>true,()=>false)));
  if(exists.some(Boolean)) { console.error('Configuration files already exist. Review them before replacing.'); process.exitCode=1; }
  else {
    const rl=createInterface({input:stdin,output:stdout});
    try {
      const ask=label=>rl.question(label+': ');
      const input={name:await ask('Unique Cloudflare Worker name'),
        domain:await ask('Owned domain HTTPS origin'),
        api:await ask('Production API HTTPS origin'),
        terms:await ask('Approved terms HTTPS URL'),
        privacy:await ask('Approved privacy HTTPS URL'),
        checkout:await ask('Approved checkout HTTPS origins, comma-separated'),
        app:await ask('Authenticated app HTTPS origin (optional)')};
      const configs=createConfigs(input);
      await writeFile(files[0],JSON.stringify(configs.staging,null,2)+'\n',{flag:'wx'});
      await writeFile(files[1],JSON.stringify(configs.production,null,2)+'\n',{flag:'wx'});
      console.log('Created staging and production configuration files. No secrets were saved.');
    } catch(e) { console.error(e.message); process.exitCode=1; }
    finally { rl.close(); }
  }
}
