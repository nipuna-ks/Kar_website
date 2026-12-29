import {identityPost,identityConfigured} from './identity-server.mjs';
import {issueSessionHandoff,redeemSessionHandoff,usableToken} from './session-handoff-store.mjs';

const lookupAllowed=/^\/api\/v1\/identity-service\/public\/users\/lookup$/;
const loginAllowed=/^\/api\/v1\/identity-service\/public\/auth\/login$/;

export function sessionAppOrigin(config) {
  const raw=config.sessionAppOrigin||'';
  try {
    const url=new URL(raw);
    const loopback=url.protocol==='http:' && (url.hostname==='localhost'||url.hostname==='127.0.0.1');
    const remote=url.protocol==='https:' && url.hostname!=='localhost'&&url.hostname!=='127.0.0.1';
    if ((!loopback&&!remote)||url.username||url.password||url.pathname!=='/'||url.search||url.hash) return '';
    return url.origin;
  } catch { return ''; }
}

export function authConfigured(config) {
  return identityConfigured(config) && !!sessionAppOrigin(config);
}

function readIsSubscribed(user) {
  if (!user || typeof user!=='object' || !Object.hasOwn(user,'isSubscribed') || user.isSubscribed===null) return null;
  return user.isSubscribed===true;
}

function identityUserExists(data) {
  if (!data||typeof data!=='object') return false;
  if (typeof data.exists==='boolean') return data.exists;
  const user=data.user??data.data?.user;
  return !!(user&&typeof user==='object'&&(user.email||user.id||user.userId));
}

export async function lookupIdentityUser(config,email,fetcher=fetch) {
  const path=config.identityLookupPath;
  let response;
  try {
    response=await identityPost(config,path,lookupAllowed,{email,includeUser:true},fetcher);
  } catch {
    return {configured:true,available:false};
  }
  if (!response.configured) return {configured:false};
  if (response.status===404) return {configured:true,available:true,exists:false};
  if (response.status<200||response.status>=300) return {configured:true,available:false};
  const data=response.data||{};
  const user=typeof data.user==='object'?data.user:null;
  return {
    configured:true,available:true,
    exists:data.exists===true||identityUserExists(data),
    isSubscribed:readIsSubscribed(user)
  };
}

function identityUserType(user) {
  const raw=user?.userType??user?.user_type;
  return typeof raw==='string'?raw.trim().toUpperCase():'';
}

export async function lookupRegisteredVendor(config,email,fetcher=fetch) {
  const path=config.identityLookupPath;
  let response;
  try {
    response=await identityPost(config,path,lookupAllowed,{email,includeUser:true},fetcher);
  } catch {
    return {configured:true,available:false};
  }
  if (!response.configured) return {configured:false};
  if (response.status<200||response.status>=300) return {configured:true,available:false};
  const data=response.data||{};
  const user=typeof data.user==='object'?data.user:null;
  const exists=data.exists===true||identityUserExists(data);
  return {
    configured:true,available:true,
    exists:exists && identityUserType(user)==='VENDOR'
  };
}

export async function identityLogin(config,username,password,fetcher=fetch) {
  const path=config.identityLoginPath;
  let response;
  try {
    response=await identityPost(config,path,loginAllowed,{username,password},fetcher);
  } catch {
    return {configured:true,available:false};
  }
  if (!response.configured||!sessionAppOrigin(config)) return {configured:false};
  if (response.status<200||response.status>=300||(response.data?.authenticated)!==true) {
    return {configured:true,available:true,authenticated:false};
  }
  const data=response.data||{};
  const access=typeof data.accessToken==='string'?data.accessToken:'';
  const refresh=typeof data.refreshToken==='string'?data.refreshToken:'';
  return {
    configured:true,available:true,authenticated:usableToken(access)&&usableToken(refresh),
    accessToken:access,refreshToken:refresh,
    isSubscribed:readIsSubscribed(data.user)
  };
}

export function vendorSessionUrl(config,handoffCode,nextPath='/app/my-profile') {
  const origin=sessionAppOrigin(config);
  if (!origin||!handoffCode) return '';
  const url=new URL(origin+'/session');
  url.searchParams.set('handoff',handoffCode);
  url.searchParams.set('next',nextPath);
  return url.href;
}

export async function credentialLogin(config,email,password,fetcher=fetch) {
  const username=String(email||'').trim();
  if (!username||username.length>190||!password||password.length>256)
    return {status:401,error:'Email or password could not be verified.'};
  const lookup=await lookupIdentityUser(config,username,fetcher);
  if (!lookup.configured) return {status:503,error:'Account access is temporarily unavailable.'};
  if (!lookup.available) return {status:502,error:'Account lookup is temporarily unavailable.'};
  if (!lookup.exists) return {status:401,error:'No account was found for that email.'};
  const login=await identityLogin(config,username,password,fetcher);
  if (!login.configured) return {status:503,error:'Account access is temporarily unavailable.'};
  if (!login.available) return {status:502,error:'Sign-in is temporarily unavailable.'};
  if (!login.authenticated) return {status:401,error:'Email or password could not be verified.'};
  if (login.isSubscribed!==true) {
    return {status:200,subscribed:false,email:username,redirectTo:'/account/signup/'};
  }
  const code=issueSessionHandoff(config,login.accessToken,login.refreshToken);
  const sessionUrl=vendorSessionUrl(config,code);
  if (!sessionUrl) return {status:502,error:'The vendor portal could not be opened.'};
  return {status:200,subscribed:true,sessionUrl,redirectTo:sessionUrl};
}

export function redeemHandoff(config,originHeader,code) {
  const allowed=sessionAppOrigin(config);
  if (!allowed) return {status:503,error:'Sign-in is temporarily unavailable.'};
  if (originHeader!==allowed) return {status:403,error:'Sign-in was refused.'};
  const tokens=redeemSessionHandoff(config,code);
  if (!tokens) return {status:401,error:'This sign-in link has expired.'};
  return {status:200,accessToken:tokens.accessToken,refreshToken:tokens.refreshToken};
}