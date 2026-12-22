import {isCountry} from './countries.mjs';
import {si} from './content.mjs';
import {bundled} from './bundled-translations.mjs';

// Translation targets supported by the optional Cloud Translation integration.
export const languages=Object.freeze(('en-GB en-US af ak sq am ar hy az eu be bn bs bg ca ceb zh-Hans zh-Hant co hr cs da nl eo et fi fr fy gl ka de el gu ht ha haw he hi hmn hu is ig id ga it ja jv kn kk km rw ko ku ky lo la lv lt lb mk mg ms ml mt mi mr mn my ne no ny or ps fa pl pt pa ro ru sm gd sr st sn sd si sk sl so es su sw sv fil tg ta tt te th ti tr tk uk ur ug uz vi cy xh yi yo zu bm dv dz gn pap rn sg').split(' '));
const supported=new Set(languages);
const englishCountries=new Set('US GB AU NZ IE JM TT BS BB BZ GY AG DM GD KN LC VC ZA'.split(' '));
const secondary={LK:['si','ta','en-GB'],CA:['en-US','fr'],CH:['de','fr','it'],BE:['nl','fr','de'],
  IN:['hi','en-GB','bn','ta','te','mr','gu','kn','ml','pa','ur'],SG:['en-GB','zh-Hans','ms','ta'],
  MY:['ms','en-GB','zh-Hans','ta'],ZA:['en-GB','af','zu','xh'],FI:['fi','sv'],NZ:['en-GB','mi'],
  PK:['ur','en-GB','pa'],IL:['he','ar','en-GB'],PH:['fil','en-US'],HK:['zh-Hant','en-GB'],
  LU:['fr','de','lb'],ES:['es','ca','eu','gl'],US:['en-US','es'],GB:['en-GB','cy'],
  FO:['da','en-GB'],GL:['da','en-GB'],SN:['fr','en-GB'],PG:['en-GB'],PW:['en-GB'],TO:['en-GB'],TV:['en-GB'],VU:['en-GB','fr'],
  BQ:['nl','pap','en-GB'],CW:['pap','nl','en-GB']};
export function normalizeLanguage(value,country='') {
  if (typeof value!=='string') return '';
  try {
    const l=new Intl.Locale(value);
    let id=l.language;
    if (id==='zh') id=l.maximize().script==='Hant'?'zh-Hant':'zh-Hans';
    if (id==='en') id=l.region==='US'||(!l.region && country==='US')?'en-US':'en-GB';
    if (id==='tl') id='fil';
    if (id==='nb' || id==='nn') id='no';
    return supported.has(id)?id:'';
  } catch { return ''; }
}
export function defaultLanguage(country,preferences=[]) {
  if (!isCountry(country)) return preferences.map(l=>normalizeLanguage(l)).find(Boolean)||'en-GB';
  if (englishCountries.has(country)) return country==='US'?'en-US':'en-GB';
  let primary='';
  try { primary=normalizeLanguage(new Intl.Locale('und-'+country).maximize().toString(),country); } catch {}
  const choices=secondary[country]||[primary];
  for (const pref of preferences) {
    const language=normalizeLanguage(pref,country);
    if (language.startsWith('en-') && !primary.startsWith('en-')) {
      try { if (new Intl.Locale(pref).region!==country) continue; } catch { continue; }
    }
    if (language && choices.includes(language)) return language;
  }
  return choices.find(l=>supported.has(l)) || primary || 'en-GB';
}
export function languageChoices(country) {
  return languages;
}
export function languageName(language) {
  try { return new Intl.DisplayNames([language],{type:'language',fallback:'code'}).of(language); }
  catch { return language; }
}
export function isRTL(language) { return /^(ar|fa|he|ur|ps|sd|ug|yi)(-|$)/.test(language); }
export function translationTarget(language) {
  if (!supported.has(language) || language.startsWith('en-')) return '';
  return ({'zh-Hans':'zh-CN','zh-Hant':'zh-TW',fil:'tl'})[language]||language;
}
export function localTranslate(text,language,catalog={}) {
  if (typeof text!=='string') return text;
  if (['Starter','Growth','Enterprise','KARSTATION'].includes(text)) return text;
  if (bundled[language]?.[text]) return bundled[language][text];
  if (typeof catalog[text]==='string' && catalog[text]) return catalog[text];
  if (language==='si' && si[text]) return si[text];
  if (language==='en-US') return text.replaceAll('centre','center').replaceAll('Centre','Center');
  return text;
}
