import {spawn} from 'node:child_process';
import {mkdtemp,readFile,rm,access} from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import assert from 'node:assert/strict';
import {createApp,readConfig} from '../server.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const candidates=[process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].filter(Boolean);
let browser;
for (const p of candidates) { try { await access(p); browser=p; break; } catch {} }
if (!browser) throw Error('Set CHROME_PATH to a Chromium browser executable.');
const profile=await mkdtemp(path.join(os.tmpdir(),'karstation-browser-'));
const server=createApp(readConfig({}));
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const base='http://127.0.0.1:'+server.address().port;
const child=spawn(browser,['--headless=new','--disable-gpu','--no-first-run','--disable-background-networking',
  '--remote-debugging-port=0','--user-data-dir='+profile,'about:blank'],{windowsHide:true,stdio:['ignore','ignore','pipe']});
let browserError='';
child.stderr?.on('data',chunk=>{browserError=(browserError+chunk.toString()).slice(-3000);});
child.on('error',error=>{browserError=error.message;});
let ws;
try {
  let port;
  for(let i=0;i<100&&!port;i++) {
    try { port=(await readFile(path.join(profile,'DevToolsActivePort'),'utf8')).split('\n')[0]; } catch {}
    if (child.exitCode!==null) break;
    if (!port) await sleep(100);
  }
  assert.ok(port,'Browser debug port unavailable. '+browserError);
  const tabs=await (await fetch('http://127.0.0.1:'+port+'/json/list')).json();
  ws=new WebSocket(tabs.find(t=>t.type==='page').webSocketDebuggerUrl);
  await new Promise((resolve,reject)=>{ws.onopen=resolve;ws.onerror=reject;});
  let next=0; const pending=new Map(), errors=[];
  ws.onmessage=event=>{
    const m=JSON.parse(event.data);
    if(m.id && pending.has(m.id)) {const {resolve,reject}=pending.get(m.id);pending.delete(m.id);m.error?reject(m.error):resolve(m.result);}
    if(m.method==='Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.text);
  };
  const send=(method,params={})=>new Promise((resolve,reject)=>{
    const id=++next; pending.set(id,{resolve,reject}); ws.send(JSON.stringify({id,method,params}));
  });
  const evaluate=async expression=>{
    const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});
    if(r.exceptionDetails) throw Error(r.exceptionDetails.text);
    return r.result.value;
  };
  await send('Runtime.enable'); await send('Page.enable');
  async function go(route,condition) {
    await send('Page.navigate',{url:base+route});
    let ok=false;
    for(let i=0;i<80&&!ok;i++) {try{ok=await evaluate(condition);}catch{} if(!ok)await sleep(100);}
    assert.ok(ok,'Page failed: '+route+' '+errors.join(', '));
  }
  await go('/',"!!document.querySelector('h1') && document.body.innerText.includes('One command centre')");
  await evaluate("document.querySelector('.theme-button').click()");
  await sleep(100);
  assert.equal(await evaluate("document.documentElement.dataset.theme"),'dark');
  await go('/pricing/',"document.body.innerText.includes('Subscription plans')");
  await go('/account/signup/',"document.body.innerText.includes('Choose your plan')");
  assert.equal(await evaluate("document.querySelectorAll('input[value]:not([value=\"\"])').length"),1);
  await go('/account/login/',"!!document.querySelector('input[type=password]')");
  assert.equal(await evaluate("document.querySelector('input[type=password]').value"),'');
  assert.equal(await evaluate("document.querySelector('button[type=submit]').disabled"),true);
  await go('/how-it-works.html',"!!document.querySelector('#repair-example')");
  assert.deepEqual(errors,[],'Browser runtime errors');
  console.log('Browser smoke checks passed.');
} finally {
  ws?.close(); child.kill(); await new Promise(r=>server.close(r));
  await sleep(300);
  if (path.dirname(path.resolve(profile))===path.resolve(os.tmpdir()) && path.basename(profile).startsWith('karstation-browser-'))
    await rm(profile,{recursive:true,force:true,maxRetries:3}).catch(()=>{});
}
