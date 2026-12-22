/**
 * Merge QA settings from KARSTATION_Website_v199 cpanel-api/config.php into .env.local.
 * Local-only overrides (localhost payment URLs, PORT) are preserved.
 */
import {readFile,writeFile} from 'node:fs/promises';
import {dirname,join} from 'node:path';
import {fileURLToPath} from 'node:url';

const ROOT=join(dirname(fileURLToPath(import.meta.url)),'..');
const V199_CONFIG=join(ROOT,'..','KARSTATION_Website_v199','website','cpanel-api','config.php');
const V199_DEV_VARS=join(ROOT,'..','KARSTATION_Website_v199','website','.dev.vars');
const V199_DEV_LOCAL=join(ROOT,'..','KARSTATION_Website_v199','website','.dev.vars.local');
const V199_QA_VARS=join(ROOT,'..','KARSTATION_Website_v199','website','.dev.vars.qa');
const ENV_LOCAL=join(ROOT,'.env.local');

const PHP_TO_KAR={
  KAR_LOOKUP_API_KEY:'KARSTATION_LOOKUP_API_KEY',
  PAYMENT_SERVICE_URL:'KARSTATION_PAYMENT_SERVICE_URL',
  WEBSITE_PAYMENT_KEY:'KARSTATION_WEBSITE_PAYMENT_KEY',
  SUBSCRIPTION_CHECKOUT_VENDOR_ID:'KARSTATION_SUBSCRIPTION_CHECKOUT_VENDOR_ID',
  PAYMENT_DEV_STUB:'KARSTATION_PAYMENT_DEV_STUB',
  IDENTITY_LOOKUP_HOST:'KARSTATION_IDENTITY_LOOKUP_HOST',
  IDENTITY_LOOKUP_PORT:'KARSTATION_IDENTITY_LOOKUP_PORT',
  IDENTITY_LOOKUP_PATH:'KARSTATION_IDENTITY_LOOKUP_PATH',
  IDENTITY_LOGIN_PATH:'KARSTATION_IDENTITY_LOGIN_PATH',
  IDENTITY_WEBSITE_SUBSCRIPTION_PROVISION_PATH:'KARSTATION_IDENTITY_WEBSITE_SUBSCRIPTION_PROVISION_PATH',
  SESSION_APP_ORIGIN:'KARSTATION_SESSION_APP_ORIGIN'
};

function parsePhpConfig(text) {
  const out=Object.create(null);
  for (const key of Object.keys(PHP_TO_KAR)) {
    const re=new RegExp(`'${key}'\\s*=>\\s*"([^"]*)"`);
    const reSingle=new RegExp(`'${key}'\\s*=>\\s*'([^']*)'`);
    const m=text.match(re)||text.match(reSingle);
    if (m) out[key]=m[1];
  }
  return out;
}

function parseDevVars(text) {
  const out=Object.create(null);
  for (const line of text.split(/\r?\n/)) {
    const trimmed=line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq=trimmed.indexOf('=');
    if (eq<1) continue;
    out[trimmed.slice(0,eq).trim()]=trimmed.slice(eq+1).trim();
  }
  return out;
}

function parseEnvLocal(text) {
  const lines=text.split(/\r?\n/);
  const map=Object.create(null);
  const order=[];
  for (const line of lines) {
    const trimmed=line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq=trimmed.indexOf('=');
    if (eq<1) continue;
    const key=trimmed.slice(0,eq).trim();
    map[key]=trimmed.slice(eq+1).trim();
    if (!order.includes(key)) order.push(key);
  }
  return {lines,map,order};
}

const PRESERVE_KEYS=new Set([
  'KARSTATION_LOCAL_DEV',
  'KARSTATION_PUBLIC_ORIGIN',
  'PORT',
  'KARSTATION_PAYMENT_SUCCESS_ORIGIN',
  'KARSTATION_PAYMENT_SUCCESS_URL',
  'KARSTATION_RECAPTCHA_API_KEY'
]);

async function readOptional(path) {
  try {
    return await readFile(path,'utf8');
  } catch {
    return '';
  }
}

const php=await readFile(V199_CONFIG,'utf8');
const phpVals=parsePhpConfig(php);
let extra=Object.create(null);
for (const file of [V199_QA_VARS,V199_DEV_VARS,V199_DEV_LOCAL]) {
  const text=await readOptional(file);
  if (text) extra={...extra,...parseDevVars(text)};
}
let envText=await readOptional(ENV_LOCAL);
if (!envText.trim()) {
  envText=`# Local checkout UI testing. Open http://localhost:3000 only.
KARSTATION_LOCAL_DEV=true
KARSTATION_PUBLIC_ORIGIN=http://localhost:3000
PORT=3000
`;
}
const {map,order}=parseEnvLocal(envText);

for (const [phpKey,karKey] of Object.entries(PHP_TO_KAR)) {
  const value=phpVals[phpKey];
  if (value===undefined || PRESERVE_KEYS.has(karKey)) continue;
  if (value==='') continue;
  map[karKey]=value;
  if (!order.includes(karKey)) order.push(karKey);
}

const header=`# Synced from KARSTATION_Website_v199 cpanel-api/config.php (${new Date().toISOString().slice(0,10)})
# Re-run: node scripts/sync-env-from-v199.mjs
`;
const body=order.map(key=>`${key}=${map[key]}`).join('\n');
const comments=`# Payment success URLs stay on localhost for local Paycorp return.
`;
await writeFile(ENV_LOCAL,`${header}\n${comments}\n${body}\n`);
console.log(`Wrote ${ENV_LOCAL}`);