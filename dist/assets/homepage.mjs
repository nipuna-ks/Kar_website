import { createElement as h, useEffect, useRef, useState, Fragment as ReactFragment } from './react-vendor.mjs';

import { routes, navigation, explore, plans, hero, footerGroups, priceLabel } from './content.mjs';


import {LocaleControls} from './locale-ui.mjs';

const preferenceKey = 'karstation-home-preferences';
const defaults = { theme:'light', language:'en-GB', remember:false };
function readPreferences() {
  try {
    const p = JSON.parse(localStorage.getItem(preferenceKey) || '{}');
    return p.remember === true ? { ...defaults, ...p } : defaults;
  } catch { return defaults; }
}
function href(route, suffix = '') {
  if (route === 'home') return '/';
  return routes[route] + suffix;
}
const iconPaths = {
  menu:'M3 6h18M3 12h18M3 18h18', close:'M6 6l12 12M18 6L6 18',
  sun:'M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM12 2v2M12 20v2M2 12h2M20 12h2M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2',
  moon:'M20 15.5A9 9 0 0 1 8.5 4 9 9 0 1 0 20 15.5z',
  workflow:'M4 5h5v5H4zM15 14h5v5h-5zM9 7h6v9h0M6 10v8h7',
  grid:'M3 3h8v8H3zM13 3h8v8h-8zM3 13h8v8H3zM13 13h8v8h-8z',
  chart:'M3 20h18M6 17v-5M12 17V7M18 17V3',
  document:'M6 3h8l5 5v13H6zM14 3v6h5M9 13h7M9 17h7',
  globe:'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM2 12h20M12 2c5 5 5 15 0 20M12 2c-5 5-5 15 0 20'
};
function Icon({ name, size=20 }) {
  return h('svg', { width:size, height:size, viewBox:'0 0 24 24', fill:'none', stroke:'currentColor',
    strokeWidth:1.7, strokeLinecap:'round', strokeLinejoin:'round', 'aria-hidden':true },
    h('path', { d:iconPaths[name] || iconPaths.grid }));
}
function Logo() {
  return h('a', { href:'/', className:'logo', 'aria-label':'KARSTATION home' },
    h('img', { src:'/assets/karstation-wordmark.png', alt:'KARSTATION', width:190, height:40 }));
}
export function HomePage({locale}) {
  const [prefs,setPrefs] = useState(readPreferences);
  const [menu,setMenu] = useState(false);
  const [cookieChoice,setCookieChoice] = useState(prefs.remember);
  const dialog = useRef(null);
  const t = locale.t;
  useEffect(() => {
    document.documentElement.dataset.theme = prefs.theme;
    document.title = 'KARSTATION';
    try {
      if (prefs.remember) localStorage.setItem(preferenceKey,JSON.stringify(prefs));
      else localStorage.removeItem(preferenceKey);
    } catch { /* Preferences work in memory when storage is unavailable. */ }
  }, [prefs]);
  const change = patch => setPrefs(p=>({...p,...patch}));
  const toggleTheme = () => change({ theme:prefs.theme==='dark'?'light':'dark' });
  const localText = t;
  const link = (route,label,cls='',suffix='') => h('a', { key:route+'-'+label, href:href(route,suffix), className:cls,
    onClick:()=>setMenu(false) }, localText(label));
  const openSettings = () => { setCookieChoice(prefs.remember); dialog.current?.showModal(); };
  return h(ReactFragment, null,
    h('a', { href:'#main', className:'skip' }, 'Skip to content'),
    h('header', { className:'header' },
      h('div', { className:'container header-row' },
        h(Logo),
        h('nav', { className:'desktop-nav', 'aria-label':'Main navigation' },
          navigation.map(([label,route])=>link(route,label,route==='home'?'current':''))),
        h('div', { className:'header-tools' },
          h(LocaleControls,{locale}),
          link('login','Log in','login-link'),
          h('button', { className:'icon-button theme-button', onClick:toggleTheme,
            'aria-label':t(prefs.theme==='dark'?'Light mode':'Dark mode'), title:t(prefs.theme==='dark'?'Light mode':'Dark mode') },
            h(Icon, { name:prefs.theme==='dark'?'sun':'moon' })),
          h('button', { className:'icon-button menu-button', 'aria-expanded':menu, 'aria-controls':'mobile-navigation',
            'aria-label':t('Menu'), onClick:()=>setMenu(x=>!x) }, h(Icon,{name:menu?'close':'menu'})))),
      menu && h('nav', { id:'mobile-navigation', className:'mobile-nav container', 'aria-label':'Mobile navigation' },
        navigation.map(([label,route])=>link(route,label)), link('login','Log in'))),
    h('main', { id:'main' },
      locale.translationFallback && h('p',{className:'container notice',role:'status'},t('Translation unavailable. Some text is shown in English.')),
      locale.machineTranslation && h('p',{className:'container notice',role:'status'},t('Translations may be automated. The English version of legal documents governs.')),
      h('section', { className:'hero' },
        h('div', { className:'container hero-grid' },
          h('div', { className:'hero-copy' },
            h('span', { className:'eyebrow' }, h('i'), localText(hero.eyebrow)),
            h('h1', null, localText(hero.title)),
            h('p', null, localText(hero.description)),
            h('div', { className:'hero-actions' },
              link('signup','Subscribe','button primary'),
              h('a', { href:'#plans', className:'button outline' }, t('Compare plans')),
              link('process','Follow a repair','hero-link','#repair-example'))),
          h('figure', { className:'hero-image' },
            h('img', { src:'/assets/home-karstation-racing.webp', alt:'Blue KARSTATION racing car alongside red and orange racing cars, above the KARSTATION pit canopy and team',
              width:840, height:472, fetchPriority:'high' }),
            h('figcaption', null, h('span', null, 'KARSTATION'), h('span', null, t('Built around the vehicle.')))))),
      h('section', { className:'section container', 'aria-labelledby':'explore-title' },
        h('div', { className:'section-heading' }, h('span', { className:'kicker' }, 'KARSTATION'),
          h('h2', { id:'explore-title' }, t('Explore KARSTATION'))),
        h('div', { className:'explore-grid' }, explore.map(item=>
          h('article', { key:item.route, className:'explore-card' },
            h('span', { className:'icon-tile' }, h(Icon,{name:item.icon,size:24})),
            h('h3', null, t(item.title)), h('p', null, t(item.text)),
            link(item.route,item.label,'text-link',item.suffix || ''))))),
      h('section', { id:'plans', className:'plans-section', 'aria-labelledby':'plans-title' },
        h('div', { className:'container section' },
          h('div', { className:'section-heading' }, h('span', { className:'kicker' }, 'KARSTATION'),
            h('h2', { id:'plans-title' }, t('Subscription Plans'))),
          h('div', { className:'plans-grid' }, plans.map(plan=>
            h('article', { key:plan.name, className:'plan-card '+(plan.recommended?'recommended':'') },
              plan.recommended && h('span', { className:'badge' }, t('Recommended for growing teams')),
              h('h3', null, plan.name),
              h('div', { className:'price' }, '$'+priceLabel(plan,false),
                h('span', null, ' USD / '+t('month'))),
              h('p', { className:'discount' }, '$'+plan.discount+'.00 '+t('off the standard monthly price for eligible Fair Trade Auto businesses. Eligibility is confirmed before billing.')),
              h('p', { className:'plan-description' }, t(plan.description)),
              h('a', { href:href('signup')+'&plan='+encodeURIComponent(plan.name),
                className:'button '+(plan.recommended?'primary':'secondary'), 'aria-label':t('Sign Up')+' '+plan.name }, t('Sign Up'))))),
          h('p', { className:'plan-note' }, t('All prices are in US dollars.')),
          link('pricing','Compare plans','text-link')))),
    h('footer', { className:'footer' },
      h('div', { className:'container footer-grid' },
        h('div', { className:'footer-brand' }, h(Logo), h('p', null,t('Built around the vehicle.')),
          h('div', { className:'socials' },
            h('a', { href:'https://play.google.com/store/search?q=KARSTATION&c=apps', 'aria-label':'Search KARSTATION on Google Play' },
              h('img', { src:'/assets/google-play-badge.png', alt:'Google Play', width:132, height:39 })),
            h('a', { href:'https://facebook.com/karstation' }, 'Facebook'),
            h('a', { href:'https://linkedin.com/company/karstation/' }, 'LinkedIn'))),
        footerGroups.map(([title,items])=>h('div', { key:title, className:'footer-group' },
          h('h3', null,t(title)), items.map(([label,route])=>link(route,label))))),
      h('div', { className:'container footer-bottom' },
        h('p', null, '© 2026 KARSTATION. All rights reserved. Use of KARSTATION materials is subject to the Platform User Terms and Conditions and applicable law.'),
        h('button', { className:'footer-button', onClick:openSettings }, t('Cookie settings')))),
    h('dialog', { ref:dialog, className:'settings-dialog', 'aria-labelledby':'settings-title' },
      h('div', { className:'dialog-content' },
        h('h2', { id:'settings-title' },t('Cookie settings')),
        h('p', null, 'Choose whether this device remembers your appearance. Language and country selections last for this browser session.'),
        h('label', { className:'check' }, h('input', { type:'checkbox', checked:cookieChoice, onChange:e=>setCookieChoice(e.target.checked) }),
          'Remember my preferences'),
        h('div', { className:'dialog-actions' },
          h('button', { className:'button secondary', onClick:()=>dialog.current.close() },t('Close')),
          h('button', { className:'button primary', onClick:()=>{change({remember:cookieChoice});dialog.current.close();} },'Save preferences')))));
}
// A fragment keeps the page immediately visible on first render.


