import {isCountry} from './countries.mjs';
import {currencies,reportedModels,plateExamples} from './market-examples-data.mjs';
import {additionalPlates} from './additional-plates.mjs';

// Illustrative amounts in the local currency, not exchange-rate conversions or quotes.
const amounts={LKR:[8000,4000],INR:[4000,2000],JPY:[8000,4000],KRW:[80000,40000],
  CNY:[600,300],IDR:[800000,400000],VND:[800000,400000],THB:[1800,900],
  PHP:[2500,1250],PKR:[8000,4000],BDT:[6000,3000],NPR:[6000,3000],
  HUF:[30000,15000],CLP:[80000,40000],COP:[300000,150000],ARS:[80000,40000],
  NGN:[80000,40000],GHS:[800,400],KES:[8000,4000],TZS:[100000,50000],
  ZAR:[800,400],EGP:[1200,600],ISK:[16000,8000],MMK:[160000,80000]};
// The current catalogue uses single-word makes. Keep multi-word makes explicit
// when adding new entries so the model name remains intact.
const multiWordMakes=['Alfa Romeo','Aston Martin','Land Rover','Mercedes-Benz','Rolls-Royce'];
export function splitVehicleName(vehicle) {
  if (!vehicle) return {make:null,vehicleModel:null};
  const make=multiWordMakes.find(name=>vehicle.startsWith(name+' '))||vehicle.split(' ')[0];
  return {make,vehicleModel:vehicle.slice(make.length).trim()||null};
}
export function localExample(country) {
  if (!isCountry(country)) return null;
  const currency=currencies[country]==='XXX'?null:currencies[country];
  const values=currency?(amounts[currency]||[80,40]):null;
  const registration=additionalPlates[country]||plateExamples[country];
  const model=reportedModels[country]||null;
  return {country,model,...splitVehicleName(model),plate:registration?.plate||null,plateSource:registration?.source||null,
    currency,parts:values?.[0]??null,labor:values?.[1]??null};
}
export function formatExampleMoney(amount,currency,language='en-GB') {
  if (!currency || !Number.isFinite(amount)) return '';
  try { return new Intl.NumberFormat(language,{style:'currency',currency,currencyDisplay:'code'}).format(amount); }
  catch { return currency+' '+amount.toFixed(2); }
}
export const exampleSources={
  models:'https://www.autopunditz.com/post/top-selling-cars-by-country-2025',
  sriLanka:'https://www.ft.lk/top-story/Vehicle-registrations-surge-in-December-2025-to-10-year-high/26-787250',
  plates:'https://www.dtksoft.com/files/plate-formats.pdf',
  regional:'https://github.com/timii/plate-atlas/',
  atlasFile:'https://github.com/timii/plate-atlas/blob/main/src/data/countries/en/',
  sriLankaPlate:'https://hirantha.me/tools/sri-lanka-vehicle-number-plate-checker',
  currencies:'https://www.unicode.org/cldr/charts/49/supplemental/territory_information.html'
};
