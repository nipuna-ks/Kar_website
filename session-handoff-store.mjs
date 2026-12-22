import {createHmac,randomBytes} from 'node:crypto';

const ttlMs=60_000;
const store=new Map();

function prune(now=Date.now()) {
  for (const [id,row] of store) if (row.expires<=now) store.delete(id);
}

export function handoffPepper(config) {
  return config.sessionHandoffSecret||config.lookupApiKey||config.websitePaymentKey||'';
}

export function issueSessionHandoff(config,accessToken,refreshToken,now=Date.now()) {
  const pepper=handoffPepper(config);
  if (!pepper || !usableToken(accessToken) || !usableToken(refreshToken)) return '';
  prune(now);
  const code=randomBytes(32).toString('base64url');
  const id=createHmac('sha256',pepper).update(`karstation:session-handoff:v1:${code}`).digest('hex');
  store.set(id,{accessToken,refreshToken,expires:now+ttlMs});
  return code;
}

export function redeemSessionHandoff(config,code,now=Date.now()) {
  const pepper=handoffPepper(config);
  if (!pepper || !/^[A-Za-z0-9_-]{43}$/.test(code)) return null;
  prune(now);
  const id=createHmac('sha256',pepper).update(`karstation:session-handoff:v1:${code}`).digest('hex');
  const row=store.get(id);
  if (!row || row.expires<=now) return null;
  store.delete(id);
  return {accessToken:row.accessToken,refreshToken:row.refreshToken};
}

export function usableToken(value) {
  return typeof value==='string' && value.length>=8 && value.length<=8192 && !/[\u0000-\u0020#]/.test(value);
}