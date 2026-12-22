import {writeFile,mkdir} from 'node:fs/promises';
import {countryCodes,countryName} from './src/countries.mjs';
import {localExample} from './src/local-examples.mjs';
const rows=[['country','name','currency','reported_model','registration_example','registration_source']];
for (const country of countryCodes) {
  const s=localExample(country);
  rows.push([country,countryName(country),s.currency||'Unavailable',s.model||'Unavailable',s.plate||'Unavailable',s.plateSource||'Unavailable']);
}
const csv=rows.map(r=>r.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(',')).join('\r\n')+'\r\n';
await mkdir(new URL('./reports/',import.meta.url),{recursive:true});
await writeFile(new URL('./reports/local-examples.csv',import.meta.url),'\uFEFF'+csv,'utf8');
console.log('Wrote local example coverage for '+countryCodes.length+' markets.');
