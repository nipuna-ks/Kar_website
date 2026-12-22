import test from 'node:test';
import assert from 'node:assert/strict';
import {Readable,Writable} from 'node:stream';
import {once} from 'node:events';
import {createRequestHandler,readConfig} from '../server.mjs';
import {pages} from '../gateway.mjs';

// Exercise the actual Node request handler without requiring loopback access.
async function call(handler,url,headers={},method='GET') {
  const req=Readable.from([]); Object.assign(req,{url,method,headers,socket:{remoteAddress:'test'}});
  const chunks=[], response=new Writable({write(chunk,encoding,done){chunks.push(chunk);done();}});
  const resultHeaders={}; response.setHeader=(key,value)=>{resultHeaders[key.toLowerCase()]=value;};
  const finished=once(response,'finish'); await handler(req,response); await finished;
  return {status:response.statusCode,headers:resultHeaders,body:Buffer.concat(chunks).toString('utf8')};
}
test('Node handler serves every route and built module with security headers',async()=>{
  const handler=createRequestHandler(readConfig({}));
  for (const page of pages) {
    const result=await call(handler,page);
    assert.equal(result.status,200,page); assert.match(result.headers['content-type'],/text\/html/);
    assert.equal(result.headers['x-content-type-options'],'nosniff');
  }
  for (const file of ['entry.mjs','countries.mjs','pricing.mjs','locales.mjs','locale-ui.mjs','messages.mjs','bundled-translations.mjs']) {
    const result=await call(handler,'/assets/'+file);
    assert.equal(result.status,200,file); assert.match(result.headers['content-type'],/javascript/);
  }
  const config=JSON.parse((await call(handler,'/api/config',{'x-karstation-country':'US'})).body);
  assert.equal(config.country,''); assert.equal(config.checkoutConfigured,false);
  assert.equal((await call(handler,'/missing/')).status,404);
  assert.equal((await call(handler,'/api/subscriptions/checkout',{},'POST')).status,503);
  assert.equal((await call(handler,'/pricing/',{},'HEAD')).body,'');
});
