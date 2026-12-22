import test from 'node:test';
import assert from 'node:assert/strict';
import {installDOM} from './dom-fixture.mjs';
const wait=()=>new Promise(r=>setTimeout(r,80));
test('React renders the main public and account routes',async()=>{
  const {root,win}=installDOM();
  globalThis.fetch=async()=>Response.json({backendConfigured:false,checkoutConfigured:false});
  const errors=[], original=console.error;
  console.error=(...args)=>errors.push(args.map(String).join(' '));
  try {
    const {Root,appRoot}=await import('../src/entry.mjs');
    const {createElement,version}=await import('../src/react-vendor.mjs');
    assert.equal(version,'19.3.0');
    const cases=[
      ['/','One command centre'],
      ['/pricing/','Subscription plans'],
      ['/account/signup/','Choose your plan'],
      ['/account/login/','Log in'],
      ['/account/reset/','Reset password'],
      ['/how-it-works.html','How it works'],
      ['/terms/','Terms and conditions']
    ];
    for (const [path,expected] of cases) {
      win.location.pathname=path;
      appRoot.render(createElement(Root));
      for (let i=0;i<60 && !root.textContent.includes(expected);i++) await wait();
      assert.ok(root.textContent.includes(expected),path+' did not render: '+errors.join(' | '));
    }
    assert.deepEqual(errors,[]);
    appRoot.unmount();
  } finally { console.error=original; }
});
