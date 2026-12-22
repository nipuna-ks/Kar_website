import {spawn} from 'node:child_process';
import {existsSync,readFileSync,watch,writeFileSync} from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root=path.dirname(fileURLToPath(import.meta.url));
const node=process.execPath;
const reloadFile=path.join(root,'dist','.dev-reload');

function loadEnvFile(filePath) {
  if (!existsSync(filePath)) return;
  for (const line of readFileSync(filePath,'utf8').split(/\r?\n/)) {
    const trimmed=line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq=trimmed.indexOf('=');
    if (eq<0) continue;
    const key=trimmed.slice(0,eq).trim();
    const value=trimmed.slice(eq+1).trim();
    if (process.env[key]===undefined) process.env[key]=value;
  }
}
loadEnvFile(path.join(root,'.env.local'));
const defaultPort=String(process.env.PORT||3000);
if (!process.env.KARSTATION_API_ORIGIN && !process.env.KARSTATION_PUBLIC_ORIGIN) {
  process.env.KARSTATION_LOCAL_DEV='true';
  process.env.KARSTATION_PUBLIC_ORIGIN=`http://localhost:${defaultPort}`;
}
if (process.env.KARSTATION_LOCAL_DEV==='true' && !process.env.KARSTATION_PAYMENT_SERVICE_URL && !process.env.PAYMENT_SERVICE_URL) {
  process.env.KARSTATION_PAYMENT_SERVICE_URL='https://qa.vendor.karstation.com';
  process.env.KARSTATION_PAYMENT_DEV_STUB='true';
  process.env.KARSTATION_SUBSCRIPTION_CHECKOUT_VENDOR_ID='dev-local';
}
process.env.KARSTATION_DEV_LIVE_RELOAD='true';
process.env.DEV_RELOAD_FILE=reloadFile;

function runBuild() {
  return new Promise((resolve,reject)=>{
    const child=spawn(node,['build.mjs'],{cwd:root,stdio:'inherit',env:process.env});
    child.on('exit',code=>code===0?resolve():reject(Error('build failed')));
  });
}
function bumpReloadToken() {
  writeFileSync(reloadFile,String(Date.now()),'utf8');
}

let building=false, pending=false, debounce=null;
async function rebuild(label='') {
  if (building) { pending=true; return; }
  building=true;
  try {
    await runBuild();
    bumpReloadToken();
    console.log('[dev] Rebuilt'+(label?` (${label})`:''));
  } catch (err) {
    console.error('[dev]',err.message||err);
  } finally {
    building=false;
    if (pending) { pending=false; void rebuild('queued'); }
  }
}
function scheduleRebuild(label) {
  clearTimeout(debounce);
  debounce=setTimeout(()=>void rebuild(label),250);
}

const watchTargets=[
  {path:path.join(root,'src'),recursive:true,label:'src'},
  {path:path.join(root,'public'),recursive:true,label:'public'},
  {path:path.join(root,'build.mjs'),recursive:false,label:'build.mjs'},
];
for (const {path:target,recursive,label} of watchTargets) {
  if (!existsSync(target)) continue;
  watch(target,{recursive},()=>scheduleRebuild(label));
}

await rebuild('initial');

const watchArgs=Number(process.version.match(/^v(\d+)/)?.[1]||0)>=18 ? ['--watch'] : [];
const server=spawn(node,[...watchArgs,'server.mjs'],{cwd:root,stdio:'inherit',env:process.env});
server.on('exit',code=>process.exit(code??0));
for (const sig of ['SIGINT','SIGTERM']) {
  process.on(sig,()=>{ server.kill(sig); });
}