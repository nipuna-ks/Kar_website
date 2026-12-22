import {mkdir,writeFile} from 'node:fs/promises';
import {countryCodes,countryName,countryFlag} from './src/countries.mjs';
import {defaultLanguage} from './src/locales.mjs';
import {calculatePrice,marketIndex} from './src/pricing.mjs';
const rows=[['country_code','country','flag_unicode','suggested_language','market','plan','included_users','base_usd','discount_usd','extra_user_usd','monthly_at_one_extra_usd','verification_per_attempt_usd','live_geo_status']];
for (const country of countryCodes) for (const plan of ['Starter','Growth','Enterprise']) {
  const base=calculatePrice({country,plan,users:1});
  const extra=calculatePrice({country,plan,users:base.includedUsers+1});
  rows.push([country,countryName(country),countryFlag(country),defaultLanguage(country),
    ['Sri Lanka','Listed markets','Other markets'][marketIndex(country)],plan,base.includedUsers,
    (base.baseCents/100).toFixed(2),country==='LK'?(calculatePrice({country,plan,users:1,discountVerified:true}).discountCents/100).toFixed(2):'0.00',
    (base.extraRateCents/100).toFixed(2),(extra.monthlyTotalCents/100).toFixed(2),'0.15','NOT_TESTED']);
}
const csv=rows.map(row=>row.map(x=>'"'+String(x).replaceAll('"','""')+'"').join(',')).join('\r\n')+'\r\n';
await mkdir(new URL('./reports/',import.meta.url),{recursive:true});
await writeFile(new URL('./reports/country-pricing-matrix.csv',import.meta.url),'\uFEFF'+csv,'utf8');
console.log('Wrote 750 country and plan rows.');
