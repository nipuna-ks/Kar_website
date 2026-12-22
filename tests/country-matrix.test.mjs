import test from 'node:test';
import assert from 'node:assert/strict';
import {countryCodes,isCountry,countryFlag,countryName,browserCountry,edgeCountry} from '../src/countries.mjs';
import {defaultLanguage,languageChoices,languages,normalizeLanguage,isRTL} from '../src/locales.mjs';
import {calculatePrice} from '../src/pricing.mjs';
import {createGateway,readConfig} from '../gateway.mjs';
import worker from '../worker.mjs';
import {readFile} from 'node:fs/promises';

// Independent reference transcribed from the prior pricing QA and market schedule.
const listed=new Set('AD AL AT AX BA BE BG BY CH CY CZ DE DK EE ES FI FO FR GB GG GI GR HR HU IE IM IS IT JE LI LT LU LV MC MD ME MK MT NL NO PL PT RO RS RU SE SI SJ SK SM TR UA VA XK US AU NZ'.split(' '));
const reference={Starter:[1,2500,1000,1500,6500,3500],Growth:[10,6000,2500,350,1300,650],Enterprise:[20,10000,3500,217,967,317]};
function expected(plan,users,country,verified) {
  const [included,base,discount,lk,listedRate,other]=reference[plan];
  return base-(verified?discount:0)+Math.max(0,users-included)*(country==='LK'?lk:listed.has(country)?listedRate:other);
}
const config=readConfig({KARSTATION_PUBLIC_ORIGIN:'https://web.invalid',KARSTATION_API_ORIGIN:'https://api.invalid'});
function request(data) {
  return new Request('https://web.invalid/api/subscriptions/quote',{method:'POST',headers:{Origin:'https://web.invalid','Content-Type':'application/json'},body:JSON.stringify(data)});
}
test('country inventory, flags, locale defaults and overrides cover every supported territory',async()=>{
  const fixture=JSON.parse(await readFile(new URL('./fixtures/country-codes.json',import.meta.url),'utf8'));
  assert.equal(countryCodes.length,250);
  assert.deepEqual([...countryCodes].sort(),[...fixture].sort());
  assert.equal(new Set(countryCodes).size,250);
  for (const code of countryCodes) {
    assert.ok(isCountry(code)); assert.ok(countryName(code));
    assert.equal([...countryFlag(code)].length,2);
    assert.ok(languages.includes(defaultLanguage(code)),code);
    assert.ok(languageChoices(code).includes(defaultLanguage(code)),code);
    assert.equal(edgeCountry(code.toLowerCase()),code);
  }
  for (const code of ['','ZZ','XX','T1','UK','us','../']) assert.equal(isCountry(code),false);
  for (const code of ['XX','T1','ZZ',null]) assert.equal(edgeCountry(code),'');
  assert.equal(browserCountry(['en-001','si-LK']),'LK');
  assert.equal(defaultLanguage('LK'),'si'); assert.equal(defaultLanguage('LK',['ta-LK']),'ta');
  assert.equal(defaultLanguage('LK',['en-US']),'si');
  assert.equal(defaultLanguage('CH',['fr-CH']),'fr'); assert.equal(defaultLanguage('TW'),'zh-Hant');
  assert.equal(defaultLanguage('CN'),'zh-Hans'); assert.equal(defaultLanguage('US'),'en-US');
  assert.equal(normalizeLanguage('zh-TW'),'zh-Hant'); assert.equal(normalizeLanguage('zh-CN'),'zh-Hans');
  assert.equal(defaultLanguage('NO'),'no'); assert.equal(defaultLanguage('BT'),'dz');
  assert.equal(defaultLanguage('CW'),'pap'); assert.equal(defaultLanguage('PY'),'gn');
  assert.ok(isRTL('ar')); assert.ok(isRTL('fa')); assert.equal(isRTL('si'),false);
  assert.ok(languageChoices('GB').includes('en-GB')); assert.ok(languageChoices('GB').includes('si'));
});

test('all countries, plans, boundaries and discount states pass through the actual gateway',async()=>{
  let calls=0;
  const gateway=createGateway(config,async(url,options)=>{
    assert.equal(url,'https://api.invalid/api/subscriptions/quote');
    const {plan,users,country,code}=JSON.parse(options.body); calls++;
    const verified=country==='LK' && code==='TEST-ELIGIBLE';
    return Response.json({quoteId:'test-quote',currency:'USD',monthlyTotal:expected(plan,users,country,verified)/100,
      verificationFee:0.15,codeValid:verified,discountApplied:verified});
  });
  for (const country of countryCodes) for (const [plan,rule] of Object.entries(reference)) {
    for (const users of new Set([1,rule[0],rule[0]+1,rule[0]+10,10000])) for (const code of ['','TEST-ELIGIBLE','INVALID']) {
      const verified=country==='LK' && code==='TEST-ELIGIBLE';
      const response=await gateway(request({plan,users,country,code}));
      assert.equal(response.status,200,JSON.stringify({country,plan,users,code}));
      const quote=await response.json();
      assert.equal(quote.monthlyTotal,expected(plan,users,country,verified)/100);
      assert.equal(quote.includedUsers,rule[0]); assert.equal(quote.verificationFee,0.15);
      assert.equal(quote.discountApplied,verified); assert.equal(quote.codeValid,verified);
      assert.equal(calculatePrice({plan,users,country,discountVerified:verified}).monthlyTotalCents,expected(plan,users,country,verified));
    }
  }
  assert.equal(calls,10500);
});

test('invalid countries, inconsistent prices and incorrect discount flags fail closed',async()=>{
  let calls=0;
  const gateway=createGateway(config,async()=>{calls++;return Response.json({quoteId:'q',currency:'USD',monthlyTotal:1,verificationFee:0.15,codeValid:false,discountApplied:false});});
  for (const country of ['ZZ','XX','T1','UK','lk','']) assert.equal((await gateway(request({plan:'Starter',users:1,country,code:''}))).status,400);
  assert.equal(calls,0);
  assert.equal((await gateway(request({plan:'Starter',users:1,country:'LK',code:''}))).status,502);
  const badDiscount=createGateway(config,async()=>Response.json({quoteId:'q',currency:'USD',monthlyTotal:15,verificationFee:0.15,codeValid:true,discountApplied:false}));
  assert.equal((await badDiscount(request({plan:'Starter',users:1,country:'LK',code:'TEST-ELIGIBLE'}))).status,502);
  assert.equal((await badDiscount(request({plan:'Starter',users:1,country:'US',code:'TEST-ELIGIBLE'}))).status,502);
  assert.throws(()=>calculatePrice({plan:'Starter',users:0,country:'LK'}));
  assert.throws(()=>calculatePrice({plan:'Starter',users:1,country:'ZZ'}));
});

test('only trusted edge country is used for automatic detection',async()=>{
  const env={ASSETS:{fetch:async()=>new Response('asset')}};
  const spoofed=new Request('https://web.invalid/api/config',{headers:{'X-KARSTATION-COUNTRY':'US','CF-IPCountry':'US'}});
  assert.equal((await (await worker.fetch(spoofed,env)).json()).country,'');
  const edge=new Request('https://web.invalid/api/config');
  Object.defineProperty(edge,'cf',{value:{country:'LK'}});
  assert.equal((await (await worker.fetch(edge,env)).json()).country,'LK');
  const unknown=new Request('https://web.invalid/api/config');
  Object.defineProperty(unknown,'cf',{value:{country:'XX'}});
  assert.equal((await (await worker.fetch(unknown,env)).json()).country,'');
});
