import test from 'node:test';
import assert from 'node:assert/strict';
import {createTranslator} from '../translation-server.mjs';
import {createGateway,readConfig} from '../gateway.mjs';
import {messages} from '../src/messages.mjs';
import {localTranslate,translationTarget} from '../src/locales.mjs';

test('translation uses only the static public catalog, batches and caches requests',async()=>{
  let calls=0;
  const translate=createTranslator('test-only',async(url,options)=>{
    calls++;
    assert.equal(url,'https://translation.googleapis.com/language/translate/v2');
    assert.equal(options.headers['X-Goog-Api-Key'],'test-only');
    const {q,target,source,format}=JSON.parse(options.body);
    assert.equal(target,'ta'); assert.equal(source,'en'); assert.equal(format,'text');
    assert.ok(q.length<=40); assert.ok(q.every(s=>messages.includes(s)));
    return Response.json({data:{translations:q.map(s=>({translatedText:'translated &amp; '+s}))}});
  });
  const [a,b]=await Promise.all([translate('ta'),translate('ta')]);
  assert.deepEqual(a,b); assert.equal(calls,Math.ceil(messages.length/40));
  assert.equal(a['Home'],'translated & Home');
  await assert.rejects(translate('xx')); await assert.rejects(translate('en-US'));
  assert.equal(calls,Math.ceil(messages.length/40));
  assert.equal(translationTarget('zh-Hant'),'zh-TW');
  assert.equal(localTranslate('Ownership contact details','ta'),'உரிமையாளரின் தொடர்பு விவரங்கள்');
  assert.equal(localTranslate('Unknown','fr',{}),'Unknown');
});

test('translation endpoint rejects unconfigured, unsupported and failed requests',async()=>{
  const url='https://web.invalid/api/locale?language=fr&text=private';
  const noKey=createGateway(readConfig({}));
  assert.equal((await noKey(new Request(url))).status,503);
  let calls=0;
  const gateway=createGateway(readConfig({KARSTATION_TRANSLATION_API_KEY:'test-only'}),async()=>{calls++;return new Response('',{status:503});});
  assert.equal((await gateway(new Request('https://web.invalid/api/locale?language=xx'))).status,503);
  assert.equal(calls,0);
  assert.equal((await gateway(new Request(url))).status,503); assert.equal(calls,1);
  assert.equal((await gateway(new Request(url))).status,503); assert.equal(calls,2);
});
