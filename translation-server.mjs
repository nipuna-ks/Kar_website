import {languages,translationTarget} from './src/locales.mjs';
import {messages} from './src/messages.mjs';

function decodeText(value) {
  return value.replace(/&#(x[0-9a-f]+|\d+);|&(amp|lt|gt|quot|apos|#39);/gi,(all,num,name)=>{
    if (num) { const n=num[0].toLowerCase()==='x'?parseInt(num.slice(1),16):Number(num); return n<=0x10ffff?String.fromCodePoint(n):all; }
    return ({amp:'&',lt:'<',gt:'>',quot:'"',apos:"'",'#39':"'"})[name.toLowerCase()]||all;
  });
}
export function createTranslator(key,fetcher=fetch) {
  const cache=new Map();
  return async language=>{
    if (!key || !languages.includes(language) || !translationTarget(language)) throw Error('Unavailable');
    if (cache.has(language)) return cache.get(language);
    const job=(async()=>{
      const translated={};
      for (let i=0;i<messages.length;i+=40) {
        const q=messages.slice(i,i+40);
        const response=await fetcher('https://translation.googleapis.com/language/translate/v2',{
          method:'POST',redirect:'error',headers:{'Content-Type':'application/json','X-Goog-Api-Key':key},
          body:JSON.stringify({q,source:'en',target:translationTarget(language),format:'text'}),signal:AbortSignal.timeout(15000)});
        if (!response.ok) throw Error('Unavailable');
        const data=await response.json();
        const rows=data?.data?.translations;
        if (!Array.isArray(rows) || rows.length!==q.length) throw Error('Unavailable');
        for (let j=0;j<q.length;j++) {
          if (typeof rows[j]?.translatedText!=='string' || rows[j].translatedText.length>4000) throw Error('Unavailable');
          translated[q[j]]=decodeText(rows[j].translatedText);
        }
      }
      return translated;
    })();
    cache.set(language,job);
    try { return await job; } catch (error) { cache.delete(language); throw error; }
  };
}
