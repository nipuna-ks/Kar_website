import test from 'node:test';
import assert from 'node:assert/strict';
import {installDOM} from './dom-fixture.mjs';
const wait=(ms=90)=>new Promise(r=>setTimeout(r,ms));
async function waitFor(check,timeout=2000) {
  const start=Date.now();
  while(Date.now()-start<timeout) {
    if(check()) return;
    await wait(50);
  }
  assert.ok(check(),'Timed out waiting for UI state');
}
function nodes(root) { return [root,...root.childNodes.flatMap(nodes)]; }
function props(node) { const key=Object.keys(node).find(k=>k.startsWith('__reactProps$')); return key?node[key]:null; }
function find(root,predicate) {
  const node=nodes(root).find(n=>predicate(n,props(n)));
  assert.ok(node,'Expected React element was not found'); return node;
}
function change(node,value,checked) { props(node).onChange({target:{value,checked}}); }
function submit(node) { props(node).onSubmit({preventDefault(){}}); }

test('React signup synchronizes country, automatic discount, consent and review',async()=>{
  const {root,win}=installDOM(); win.location.pathname='/account/signup/';
  let redirect=''; globalThis.location.assign=url=>{redirect=url;};
  const calls=[];
  globalThis.grecaptcha={enterprise:{ready:cb=>cb(),execute:async()=> 'test-token'}};
  globalThis.fetch=async(url,options={})=>{
    if(url==='/api/config') return Response.json({backendConfigured:true,checkoutConfigured:true,termsUrl:'https://legal.invalid/terms'});
    const data=JSON.parse(options.body); calls.push({url,data});
    if(url==='/api/subscriptions/quote') {
      const valid=data.country==='LK' && data.code==='TEST-ELIGIBLE';
      const total=data.plan==='Growth' && data.users===11 && data.country==='LK' ? (valid?38.5:63.5) : 60;
      return Response.json({quoteId:'test-quote',monthlyTotal:total,codeValid:valid,discountApplied:valid,
        includedUsers:10,extraUsers:Math.max(0,data.users-10),extraRateCents:350,discountCents:valid?2500:0});
    }
    if(url==='/api/subscriptions/validate-vendor') return Response.json({exists:false,locked:false,retryAfterSeconds:0,lockStage:0});
    if(url==='/api/subscriptions/checkout') return Response.json({checkoutUrl:'https://pay.invalid/checkout'});
    throw Error('Unexpected request '+url);
  };
  const {appRoot}=await import('../src/entry.mjs');
  await wait();
  change(find(root,(n,p)=>n.localName==='select' && p?.['aria-label']==='Country or region'),'LK');
  await wait();
  change(find(root,(n,p)=>n.localName==='select' && p?.value==='Starter'),'Growth');
  change(find(root,(n,p)=>n.localName==='input' && p?.type==='number'),'11');
  change(find(root,(n,p)=>n.localName==='input' && p?.type==='text'),'TEST-ELIGIBLE');
  await waitFor(()=>calls.some(c=>c.url==='/api/subscriptions/quote' && c.data.country==='LK' && c.data.plan==='Growth' && c.data.users===11 && c.data.code==='TEST-ELIGIBLE') && root.textContent.includes('USD 38.50'));
  submit(find(root,(n,p)=>n.localName==='form' && p?.onSubmit));
  await waitFor(()=>!!nodes(root).find(n=>n.localName==='input' && props(n)?.autoComplete==='given-name'));
  for(const [auto,value] of [['given-name','Test'],['family-name','Owner'],['email','owner@example.invalid'],['tel','+1 555 010 9999'],['off','test-id']]) {
    change(find(root,(n,p)=>n.localName==='input' && p?.autoComplete===auto),value);
  }
  change(find(root,(n,p)=>n.localName==='input' && p?.type==='checkbox'),'on',true);
  await wait(); submit(find(root,(n,p)=>n.localName==='form' && p?.onSubmit));
  await waitFor(()=>calls.some(c=>c.url==='/api/subscriptions/validate-vendor' && c.data.email==='owner@example.invalid') && (root.textContent.includes('Review and check out') || root.textContent.includes('සමාලෝචනය කර ගෙවීමට යන්න')));
  assert.ok(calls.some(c=>c.url==='/api/subscriptions/validate-vendor' && c.data.email==='owner@example.invalid'));
  change(find(root,(n,p)=>n.localName==='input' && p?.type==='checkbox'),'on',true); await wait();
  const checkout=find(root,(n,p)=>n.localName==='button' && typeof p?.onClick==='function' && p.disabled===false);
  await props(checkout).onClick(); await wait();
  assert.equal(redirect,'https://pay.invalid/checkout');
  const final=calls.find(c=>c.url==='/api/subscriptions/checkout').data;
  assert.equal(final.identityConsent,true); assert.equal(final.termsAccepted,true);
  assert.equal(final.owner.nic,'test-id'); assert.equal(final.owner.phone,'+1 555 010 9999'); assert.equal(final.country,'LK');
  assert.equal(final.recaptchaToken,'test-token');
  appRoot.unmount(); delete globalThis.grecaptcha;
});

test('React signup stays on ownership details when the vendor already exists',async()=>{
  const {root,win}=installDOM(); win.location.pathname='/account/signup/';
  globalThis.grecaptcha={enterprise:{ready:cb=>cb(),execute:async()=> 'test-token'}};
  globalThis.fetch=async(url,options={})=>{
    if(url==='/api/config') return Response.json({backendConfigured:true,checkoutConfigured:true,termsUrl:'https://legal.invalid/terms'});
    const data=JSON.parse(options.body||'{}');
    if(url==='/api/subscriptions/quote') {
      return Response.json({quoteId:'test-quote',monthlyTotal:60,codeValid:true,discountApplied:false,
        includedUsers:10,extraUsers:0,extraRateCents:350,discountCents:0});
    }
    if(url==='/api/subscriptions/validate-vendor') {
      return Response.json({error:'This vendor is already registered.',exists:true,locked:false,retryAfterSeconds:0,lockStage:0},{status:409});
    }
    throw Error('Unexpected request '+url+' '+JSON.stringify(data));
  };
  const {appRoot}=await import('../src/entry.mjs?existing-vendor');
  await wait();
  change(find(root,(n,p)=>n.localName==='select' && p?.['aria-label']==='Country or region'),'LK');
  await waitFor(()=>root.textContent.includes('USD 60.00'));
  submit(find(root,(n,p)=>n.localName==='form' && p?.onSubmit));
  await waitFor(()=>!!nodes(root).find(n=>n.localName==='input' && props(n)?.autoComplete==='given-name'));
  for(const [auto,value] of [['given-name','Test'],['family-name','Owner'],['email','taken@example.invalid'],['tel','+1 555 010 9999'],['off','test-id']]) {
    change(find(root,(n,p)=>n.localName==='input' && p?.autoComplete===auto),value);
  }
  change(find(root,(n,p)=>n.localName==='input' && p?.type==='checkbox'),'on',true);
  await wait(); submit(find(root,(n,p)=>n.localName==='form' && p?.onSubmit));
  await waitFor(()=>root.textContent.includes('This vendor is already registered.') || root.textContent.includes('මෙම වෙළෙන්දා දැනටමත් ලියාපදිංචි වී ඇත.'));
  assert.ok(root.textContent.includes('Ownership contact details') || root.textContent.includes('හිමිකරුගේ සම්බන්ධතා තොරතුරු'));
  appRoot.unmount(); delete globalThis.grecaptcha;
});

test('React signup disables the ownership form when vendor checks are locked',async()=>{
  const {root,win}=installDOM(); win.location.pathname='/account/signup/';
  globalThis.grecaptcha={enterprise:{ready:cb=>cb(),execute:async()=> 'test-token'}};
  globalThis.fetch=async(url)=>{
    if(url==='/api/config') return Response.json({backendConfigured:true,checkoutConfigured:true,termsUrl:'https://legal.invalid/terms'});
    if(url==='/api/subscriptions/quote') {
      return Response.json({quoteId:'test-quote',monthlyTotal:60,codeValid:true,discountApplied:false,
        includedUsers:10,extraUsers:0,extraRateCents:350,discountCents:0});
    }
    if(url==='/api/subscriptions/validate-vendor') {
      return Response.json({error:'Too many attempts. Please try again in 20 minutes.',exists:true,locked:true,retryAfterSeconds:1200,lockStage:1},{status:429});
    }
    throw Error('Unexpected request '+url);
  };
  const {appRoot}=await import('../src/entry.mjs?locked-vendor');
  await wait();
  change(find(root,(n,p)=>n.localName==='select' && p?.['aria-label']==='Country or region'),'LK');
  await waitFor(()=>root.textContent.includes('USD 60.00'));
  submit(find(root,(n,p)=>n.localName==='form' && p?.onSubmit));
  await waitFor(()=>!!nodes(root).find(n=>n.localName==='input' && props(n)?.autoComplete==='given-name'));
  for(const [auto,value] of [['given-name','Test'],['family-name','Owner'],['email','taken@example.invalid'],['tel','+1 555 010 9999'],['off','test-id']]) {
    change(find(root,(n,p)=>n.localName==='input' && p?.autoComplete===auto),value);
  }
  change(find(root,(n,p)=>n.localName==='input' && p?.type==='checkbox'),'on',true);
  await wait(); submit(find(root,(n,p)=>n.localName==='form' && p?.onSubmit));
  await waitFor(()=>root.textContent.includes('Too many attempts. Please try again in 20 minutes.'));
  const continueButton=find(root,(n,p)=>n.localName==='button' && p?.type==='submit');
  assert.equal(props(continueButton).disabled,true);
  appRoot.unmount(); delete globalThis.grecaptcha;
});
