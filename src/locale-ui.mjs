import {createElement as h,useEffect,useState} from './react-vendor.mjs';
import {countryOptions,countryFlag,isCountry,browserCountry} from './countries.mjs';
import {languages,defaultLanguage,languageChoices,languageName,isRTL,localTranslate} from './locales.mjs';

const storageKey='karstation-locale-session';
function readSelection() {
  try {
    const s=JSON.parse(sessionStorage.getItem(storageKey)||'{}');
    return {country:isCountry(s.country)?s.country:'',language:languages.includes(s.language)?s.language:''};
  } catch { return {country:'',language:''}; }
}
export function useLocale(config) {
  const [selection,setSelection]=useState(readSelection);
  const [remote,setRemote]=useState({language:'',messages:{},failed:false});
  const prefs=globalThis.navigator?.languages || [globalThis.navigator?.language||'en-GB'];
  const country=selection.country || config?.country || browserCountry(prefs);
  const language=selection.language || defaultLanguage(country,prefs);
  useEffect(()=>{
    try { sessionStorage.setItem(storageKey,JSON.stringify(selection)); } catch {}
  },[selection]);
  useEffect(()=>{
    document.documentElement.lang=language;
    document.documentElement.dir=isRTL(language)?'rtl':'ltr';
  },[language]);
  useEffect(()=>{
    let active=true;
    if (!config?.translationConfigured || language.startsWith('en-')) return ()=>{active=false;};
    fetch('/api/locale?language='+encodeURIComponent(language),{credentials:'same-origin'})
      .then(r=>{if(!r.ok) throw Error(); return r.json();})
      .then(r=>{if(active) setRemote({language,messages:r.messages||{},failed:false});})
      .catch(()=>{if(active) setRemote({language,messages:{},failed:true});});
    return ()=>{active=false;};
  },[language,config?.translationConfigured]);
  const setCountry=value=>setSelection({country:isCountry(value)?value:'',language:''});
  const setLanguage=value=>{if(languageChoices(country).includes(value)) setSelection(s=>({...s,language:value}));};
  const catalog=remote.language===language?remote.messages:{};
  const t=text=>localTranslate(text,language,catalog);
  return {country,language,setCountry,setLanguage,t,
    machineTranslation:!language.startsWith('en-') && remote.language===language && !remote.failed,
    translationFallback:!language.startsWith('en-') && (!config?.translationConfigured || (remote.language===language && remote.failed))};
}
export function LocaleControls({locale}) {
  const {country,language,setCountry,setLanguage,t}=locale;
  const ordered=countryOptions(language);
  return h('div',{className:'locale-controls'},
    h('label',null,h('span',{className:'sr-only'},t('Country or region')),
      h('select',{'aria-label':t('Country or region'),value:country,onChange:e=>setCountry(e.target.value)},
        h('option',{value:''},t('Select a country')),
        ordered.map(({code,name})=>h('option',{key:code,value:code},countryFlag(code)+' '+name+' ('+code+')')))),
    h('label',null,h('span',{className:'sr-only'},t('Language')),
      h('select',{'aria-label':t('Language'),title:'Google Translate language settings',value:language,onChange:e=>setLanguage(e.target.value)},
        languageChoices(country).map(l=>h('option',{key:l,value:l},languageName(l))))));
}
