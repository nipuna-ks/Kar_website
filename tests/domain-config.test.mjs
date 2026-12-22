import test from 'node:test';
import assert from 'node:assert/strict';
import {createConfigs} from '../configure-domain.mjs';
const input={name:'karstation-test',domain:'https://web.invalid',api:'https://api.invalid',
  terms:'https://legal.invalid/terms',privacy:'https://legal.invalid/privacy',
  checkout:'https://pay.invalid',app:''};
test('domain configuration keeps secrets out and separates staging from production',()=>{
  const {staging,production}=createConfigs(input);
  assert.equal(staging.workers_dev,true);
  assert.equal(staging.routes,undefined);
  assert.equal(production.routes[0].pattern,'web.invalid');
  assert.equal(production.routes[0].custom_domain,true);
  assert.equal(production.vars.KARSTATION_PUBLIC_ORIGIN,'https://web.invalid');
  assert.ok(!Object.keys(production.vars).some(k=>k.endsWith('API_KEY') || k.endsWith('TOKEN')));
});
test('managed domains and conflicting API origins are rejected',()=>{
  for(const domain of ['https://karstation-business.devindaravithmlh.chatgpt.site','https://127.0.0.1','http://web.invalid'])
    assert.throws(()=>createConfigs({...input,domain}));
  assert.throws(()=>createConfigs({...input,api:input.domain}));
});
