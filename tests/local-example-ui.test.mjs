import test from 'node:test';
import assert from 'node:assert/strict';
import {installDOM} from './dom-fixture.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
function nodes(n){return [n,...n.childNodes.flatMap(nodes)];}
function props(n){const k=Object.keys(n).find(x=>x.startsWith('__reactProps$'));return k?n[k]:null;}
function byId(root,id){return nodes(root).find(n=>n.getAttribute?.('id')===id);}
test('React examples follow country selection without changing subscription currency',async()=>{
  const {root,win}=installDOM(); win.location.pathname='/how-it-works.html';
  globalThis.fetch=async()=>Response.json({country:'LK',backendConfigured:false,translationConfigured:false});
  const {appRoot}=await import('../src/entry.mjs');
  for(let i=0;i<50&&!root.textContent.includes('Wagon R');i++) await sleep(100);
  for(const value of ['Vehicle make','Suzuki','Vehicle model','Wagon R','Currency','LKR']) assert.ok(root.textContent.includes(value),value);
  const select=nodes(root).find(n=>n.localName==='select' && props(n)?.value==='LK');
  assert.ok(select); props(select).onChange({target:{value:'GB'}});
  for(let i=0;i<50&&!root.textContent.includes('Puma');i++) await sleep(100);
  for(const value of ['Ford','Puma','GBP']) assert.ok(root.textContent.includes(value),value);
  const {createElement}=await import('../src/react-vendor.mjs');
  const {Root}=await import('../src/entry.mjs');
  win.location.pathname='/features/'; appRoot.render(createElement(Root));
  for(let i=0;i<50&&!byId(root,'profit-and-loss');i++) await sleep(100);
  for(const id of ['i-counter','profit-and-loss']) {
    assert.ok(byId(root,id)?.textContent.includes('GBP'),id);
    const values=nodes(byId(root,id)).filter(n=>n.localName==='dd').map(n=>n.textContent);
    assert.ok(values.every(v=>v.includes('GBP')&&!v.includes('USD')),id);
  }
  const gb=nodes(root).find(n=>n.localName==='select' && props(n)?.value==='GB');
  assert.ok(gb); props(gb).onChange({target:{value:'LK'}});
  for(let i=0;i<50&&!byId(root,'profit-and-loss')?.textContent.includes('LKR');i++) await sleep(100);
  for(const id of ['i-counter','profit-and-loss']) assert.ok(byId(root,id)?.textContent.includes('LKR'),id);
  win.location.pathname='/pricing/';
  appRoot.render(createElement(Root));
  for(let i=0;i<50&&!root.textContent.includes('$25');i++) await sleep(100);
  assert.ok(root.textContent.includes('$25')); assert.ok(root.textContent.includes('USD'));
  appRoot.unmount();
});
