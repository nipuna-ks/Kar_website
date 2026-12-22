import test from 'node:test';
import assert from 'node:assert/strict';
import {countryCodes} from '../src/countries.mjs';
import {localExample,formatExampleMoney,splitVehicleName} from '../src/local-examples.mjs';
import {currencies,reportedModels,plateExamples} from '../src/market-examples-data.mjs';
import {additionalPlates} from '../src/additional-plates.mjs';
import {calculatePrice} from '../src/pricing.mjs';

test('every country has a currency decision and no invented fallback model or plate',()=>{
  for (const c of countryCodes) {
    const s=localExample(c);
    assert.ok(Object.hasOwn(currencies,c),c);
    assert.equal(s.model,reportedModels[c]||null,c);
    assert.equal(s.plate,(additionalPlates[c]||plateExamples[c])?.plate||null,c);
    if (s.currency) {
      assert.match(s.currency,/^[A-Z]{3}$/);
      assert.ok(formatExampleMoney(s.parts,s.currency,'en-GB').includes(s.currency));
      assert.equal(s.parts+s.labor,s.parts*1.5);
    }
  }
  assert.equal(localExample('AQ').currency,null);
  assert.equal(localExample('ZZ'),null);
});

test('local examples change by country while subscription calculation stays in USD cents',()=>{
  for (const [c,model,currency] of [['LK','Suzuki Wagon R','LKR'],['GB','Ford Puma','GBP'],
    ['JP','Honda N-Box','JPY'],['IN','Suzuki Dzire','INR'],['US','Ford F-Series','USD'],['BG','Renault Clio','EUR']]) {
    const s=localExample(c); assert.equal(s.model,model); assert.equal(s.currency,currency); assert.ok(s.plate);
  }
  assert.equal(calculatePrice({plan:'Growth',users:11,country:'LK',discountVerified:true}).monthlyTotalCents,3850);
  assert.equal(calculatePrice({plan:'Growth',users:11,country:'GB'}).monthlyTotalCents,7300);
  assert.equal(localExample('ZW').model,null); assert.equal(localExample('ZW').plate,null);
});

test('vehicle makes and models remain separate, including multi-word names',()=>{
  for (const c of countryCodes) {
    const s=localExample(c);
    if(s.model) assert.equal(s.make+' '+s.vehicleModel,s.model,c);
    else assert.deepEqual([s.make,s.vehicleModel],[null,null],c);
  }
  assert.deepEqual(splitVehicleName('Land Rover Defender 110'),{make:'Land Rover',vehicleModel:'Defender 110'});
  assert.deepEqual([localExample('LK').make,localExample('LK').vehicleModel],['Suzuki','Wagon R']);
});
