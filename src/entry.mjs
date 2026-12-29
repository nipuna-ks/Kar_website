import {createElement as h, createRoot, useEffect, useState} from './react-vendor.mjs';
import {HomePage} from './homepage.mjs';
import {routes, navigation, plans, footerGroups} from './content.mjs';
import {recaptchaToken} from './recaptcha-client.mjs';
import {useLocale,LocaleControls} from './locale-ui.mjs';
import {countryName,countryOptions,countryFlag} from './countries.mjs';
import {localExample,formatExampleMoney,exampleSources} from './local-examples.mjs';
import {saveCheckoutSession,readCheckoutSession,readPaycorpCheckoutUrl} from './subscription-checkout-session.mjs';
import {finalizeSubscriptionAfterPayment,wasSubscriptionProvisionCompleted} from './subscription-post-payment.mjs';

let activeTranslation=text=>text;
const e = (type, props, ...children) => h(type, props, ...children.map(child=>typeof child==='string'?activeTranslation(child):child));
const link = (route, label, cls='') => e('a', {href:routes[route], className:cls}, label);
const button = (label, props={}) => e('button', {className:'button primary', ...props}, label);
const field = (label, input) => e('label', {className:'form-field'}, e('span', null, label), input);
const input = (props) => e('input', props);
const notice = (message, kind='info') => message && e('p', {className:'notice '+kind, role:kind==='error'?'alert':'status'}, message);
let runtimeConfig=null;
async function api(path, body) {
  if (body!==undefined && !(runtimeConfig?.localDev && (path==='subscriptions/checkout' || path==='subscriptions/validate-vendor') && !runtimeConfig?.paymentConfigured)) {
    const token=await recaptchaToken(path);
    if (token) body={...body,recaptchaToken:token};
  }
  const response = await fetch('/api/'+path, {
    method:body===undefined?'GET':'POST', credentials:'same-origin',
    headers:body===undefined?{}:{'Content-Type':'application/json'},
    body:body===undefined?undefined:JSON.stringify(body)
  });
  const result = await response.json().catch(()=>({}));
  if (!response.ok) {
    const error=new Error(result.error || 'The service is currently unavailable. Please try again later.');
    error.status=response.status;
    error.locked=result.locked===true;
    error.retryAfterSeconds=Number(result.retryAfterSeconds)||0;
    throw error;
  }
  return result;
}
function lockCountdownMessage(seconds) {
  const remain=Math.max(1,Number(seconds)||0);
  const hours=Math.floor(remain/3600);
  const minutes=Math.floor((remain%3600)/60);
  const secs=remain%60;
  const clock=hours>0
    ? hours+':'+String(minutes).padStart(2,'0')+':'+String(secs).padStart(2,'0')
    : minutes+':'+String(secs).padStart(2,'0');
  const label=remain>=86400
    ? 'Too many attempts. Please try again in 1 day.'
    : remain>=3600
      ? 'Too many attempts. Please try again in 1 hour.'
      : Math.ceil(remain/60)===1
        ? 'Too many attempts. Please try again in 1 minute.'
        : 'Too many attempts. Please try again in '+Math.ceil(remain/60)+' minutes.';
  return label+' ('+clock+')';
}
function useConfig() {
  const [config, setConfig] = useState(null);
  useEffect(()=>{let live=true; api('config').then(c=>{if(live){runtimeConfig=c;setConfig(c);}}).catch(()=>live&&setConfig({backendConfigured:false})); return ()=>{live=false;};},[]);
  return config;
}
function Frame({children,locale}) {
  const [menu, setMenu] = useState(false);
  return e(ReactFragment, null,
    e('a',{href:'#main',className:'skip'},'Skip to content'),
    e('header',{className:'header'},
      e('div',{className:'container header-row'},
        e('a',{href:'/',className:'logo','aria-label':'KARSTATION home'},e('img',{src:'/assets/karstation-wordmark.png',alt:'KARSTATION',width:185,height:40})),
        e('nav',{className:'desktop-nav','aria-label':'Main navigation'},navigation.map(([label,route])=>e('a',{key:route,href:routes[route]},label))),
        e('div',{className:'header-tools'},h(LocaleControls,{locale}),link('login','Log in','login-link'),
          e('button',{className:'icon-button menu-button','aria-expanded':menu,'aria-controls':'page-menu',onClick:()=>setMenu(!menu)},menu?'Close':'Menu'))),
      menu && e('nav',{id:'page-menu',className:'mobile-nav container','aria-label':'Mobile navigation'},
        navigation.map(([label,route])=>e('a',{key:route,href:routes[route]},label)),link('login','Log in'))),
    e('main',{id:'main',className:'container inner-page'},locale.translationFallback && notice('Translation unavailable. Some text is shown in English.'),
      locale.machineTranslation && notice('Translations may be automated. The English version of legal documents governs.'),children),
    e('footer',{className:'footer'},e('div',{className:'container footer-grid'},
      e('div',{className:'footer-brand'},e('a',{href:'/',className:'logo'},e('img',{src:'/assets/karstation-wordmark.png',alt:'KARSTATION',width:185,height:40}))),
      footerGroups.map(([title,items])=>e('div',{key:title,className:'footer-group'},e('h3',null,title),
        items.map(([label,route])=>e('a',{key:route,href:routes[route]},label))))),
      e('div',{className:'container footer-bottom'},e('p',null,'© 2026 KARSTATION. All rights reserved.'))));
}
import {Fragment as ReactFragment} from './react-vendor.mjs';

const pages = {
  '/network.html':['Automotive ecosystem','KARSTATION connects workshops, dealerships, parts businesses, and inspection and certification centres through a shared vehicle service workflow.'],
  '/how-it-works.html':['How it works','Start with a booking or estimate, record the vehicle and customer, plan the work, obtain approval, track progress and issue the final invoice.'],
  '/value.html':['Workshop benefits','Keep estimates, job cards, parts, approvals and customer updates together so your team can see the next action and manage margins.'],
  '/features/':['Features','Manage estimates, job cards, bookings, inventory, purchasing and reporting throughout the vehicle service process.'],
  '/solutions/':['Solutions','Explore workflows for workshops, dealerships, parts suppliers, and inspection and certification centres.'],
  '/resources/':['Resources','Use the repair walkthrough and subscription information to understand how KARSTATION supports your business.'],
  '/contact/':['Contact us','For platform, subscription or account enquiries, contact the KARSTATION team.']
};
function LocalVehicleExample({locale}) {
  const sample=localExample(locale.country);
  if (!sample) return e('section',{className:'form-panel local-example'},e('h2',null,'Local vehicle example'),
    e('p',null,'Select a country to see a local example.'));
  const money=n=>formatExampleMoney(n,sample.currency,locale.language);
  const source=(url,label)=>e('a',{href:url,target:'_blank',rel:'noopener noreferrer',className:'text-link'},label);
  return e('section',{className:'form-panel local-example'},
    e('h2',null,'Local vehicle example'),e('p',null,countryFlag(sample.country)+' '+countryName(sample.country,locale.language)),
    e('dl',{className:'example-details'},
      e('dt',null,'Vehicle make'),e('dd',{dir:'auto'},sample.make||'No local model ranking available.'),
      e('dt',null,'Vehicle model'),e('dd',{dir:'auto'},sample.vehicleModel||'No local model ranking available.'),
      e('dt',null,'Currency'),e('dd',null,sample.currency||'No local currency example available.'),
      e('dt',null,'Vehicle registration example'),e('dd',{dir:'auto'},sample.plate||'No local registration example available.')),
    sample.model && e('p',{className:'example-note'},sample.country==='LK'?'Popular used-import example, December 2025.':'Reported top-selling vehicle, 2025. Market categories vary.',
      ' ',source(sample.country==='LK'?exampleSources.sriLanka:exampleSources.models,'Model source')),
    sample.plate && e('p',{className:'example-note'},'Illustrative registration only. Formats vary by region and year. ',
      source(sample.plateSource==='lk'?exampleSources.sriLankaPlate:sample.plateSource==='dtk'?exampleSources.plates:
        sample.plateSource?.startsWith('atlas:')?exampleSources.atlasFile+sample.plateSource.slice(6)+'.json':exampleSources.regional,'Format reference')),
    e('h3',null,'Example invoice'),
    sample.currency ? e('dl',{className:'example-details'},e('dt',null,'Parts'),e('dd',null,money(sample.parts)),
      e('dt',null,'Labour'),e('dd',null,money(sample.labor)),e('dt',null,'Example subtotal'),e('dd',null,money(sample.parts+sample.labor))) :
      e('p',null,'No local currency example available.'),
    e('p',{className:'example-note'},'Illustrative amounts only. Taxes and local invoice requirements are not included. Subscription prices remain in USD.'));
}
function FeatureFinanceExamples({locale}) {
  const sample=localExample(locale.country);
  const currency=sample?.currency;
  const money=n=>formatExampleMoney(n,currency,locale.language);
  const revenue=currency?sample.parts+sample.labor:0;
  const costs=currency?sample.parts:0;
  const row=(label,value)=>[e('dt',{key:label+'-label'},label),e('dd',{key:label+'-value'},value)];
  return e('section',{className:'feature-finance', 'aria-label':'I Counter and Profit and Loss examples'},
    e('nav',{className:'page-actions','aria-label':'Financial features'},
      e('a',{href:'#i-counter',className:'text-link'},'I Counter'),
      e('a',{href:'#profit-and-loss',className:'text-link'},'Profit and Loss')),
    e('article',{id:'i-counter',className:'form-panel local-example'},
      e('h2',null,'I Counter'),
      currency?e('dl',{className:'example-details'},...row('Currency',currency),...row('Example invoice total',money(revenue))):
        e('p',null,'No local currency example available.')),
    e('article',{id:'profit-and-loss',className:'form-panel local-example'},
      e('h2',null,'Profit and Loss'),
      currency?e('dl',{className:'example-details'},...row('Currency',currency),...row('Revenue',money(revenue)),
        ...row('Expenses',money(costs)),...row('Profit',money(revenue-costs))):
        e('p',null,'No local currency example available.'),
      e('p',{className:'example-note'},'Illustrative amounts only. Taxes and local invoice requirements are not included. Subscription prices remain in USD.')));
}
function InfoPage({path,locale}) {
  const [title, description] = pages[path] || ['Page not found','The requested page could not be found.'];
  return e(ReactFragment,null,e('div',{className:'page-heading'},e('span',{className:'kicker'},'KARSTATION'),e('h1',null,title),e('p',null,description)),
    path==='/how-it-works.html' && e('ol',{id:'repair-example',className:'workflow'},
      ['Identify the vehicle','Assess and estimate','Plan and obtain approval','Execute the work','Record and invoice'].map(x=>e('li',{key:x},x))),
    path==='/network.html' && e('ul',{id:'participate',className:'workflow'},
      ['Workshops','Dealerships','Parts businesses','Inspection and certification centres'].map(x=>e('li',{key:x},x))),
    ['/network.html','/how-it-works.html','/value.html','/features/','/solutions/','/resources/'].includes(path) && e(LocalVehicleExample,{locale}),
    path==='/features/' && e(FeatureFinanceExamples,{locale}),
    path==='/contact/' && e('p',null,e('a',{href:'mailto:info@karstation.com',className:'text-link'},'info@karstation.com')),
    e('div',{className:'page-actions'},link('pricing','Subscription plans','button primary'),link('contact','Contact us','button secondary')));
}
function Pricing() {
  return e(ReactFragment,null,e('div',{className:'page-heading'},e('span',{className:'kicker'},'KARSTATION'),e('h1',null,'Subscription plans'),
    e('p',null,'Choose a plan to obtain a current quote for your country and number of users.')),
    e('div',{className:'plans-grid'},plans.map(p=>e('article',{key:p.name,className:'plan-card '+(p.recommended?'recommended':'')},
      p.recommended && e('span',{className:'badge'},'Recommended for growing teams'),
      e('h2',null,p.name),e('div',{className:'price'},'$'+p.price,e('span',null,' USD / month')),
      e('p',null,p.description),e('p',{className:'discount'},'Eligible Fair Trade Auto businesses may receive a discount after validation.'),
      e('a',{href:routes.signup+'&plan='+p.name,className:'button primary'},'Choose '+p.name)))),
    e('p',{className:'plan-note'},'Displayed prices are base monthly rates. The checkout quote confirms applicable charges.'));
}

function Signup({locale}) {
  const config = useConfig();
  const search=new URLSearchParams(location.search);
  const requested = search.get('plan');
  const paymentFailed=search.get('payment')==='failed';
  const [plan,setPlan] = useState(plans.some(p=>p.name===requested)?requested:'Starter');
  const [users,setUsers] = useState(1);
  const {country,setCountry}=locale;
  const [code,setCode] = useState(''), [savedQuote,setQuote] = useState(null), [quoteError,setQuoteError] = useState('');
  const [step,setStep] = useState(1), [busy,setBusy] = useState(false), [error,setError] = useState('');
  const [lockedUntil,setLockedUntil] = useState(0), [lockedEmail,setLockedEmail] = useState('');
  const [now,setNow] = useState(Date.now());
  const [details,setDetails] = useState({firstName:'',lastName:'',email:'',phone:'',nic:''});
  const formLocked=lockedUntil>now && details.email.trim().toLowerCase()===lockedEmail;
  const remainSeconds=formLocked?Math.max(1,Math.ceil((lockedUntil-now)/1000)):0;
  const [verify,setVerify] = useState(false), [terms,setTerms] = useState(false);
  const selectionKey=JSON.stringify([plan,Number(users),country,code.trim()]);
  const quote=savedQuote?.selectionKey===selectionKey?savedQuote:null;
  const validSelection = country && Number.isInteger(Number(users)) && Number(users)>=1 && Number(users)<=10000;
  useEffect(()=>{
    setStep(1); setVerify(false); setTerms(false);
    setDetails(d=>({...d,nic:''}));
  },[country]);
  useEffect(()=>{
    setQuote(null); setQuoteError('');
    if (!config?.backendConfigured || !validSelection) return;
    let current=true;
    const timer=setTimeout(()=>api('subscriptions/quote',{plan,users:Number(users),country,code:code.trim()})
      .then(q=>{if(current) {setQuote({...q,selectionKey}); if(code.trim() && !q.codeValid) setQuoteError('This code could not be verified.');}})
      .catch(err=>current&&setQuoteError(err.message)),350);
    return ()=>{current=false;clearTimeout(timer);};
  },[plan,users,country,code,config]);
  const update = key => ev => setDetails(d=>({...d,[key]:ev.target.value}));
  useEffect(()=>{
    if (!lockedUntil) return;
    const tick=()=>{
      const current=Date.now();
      setNow(current);
      if (current>=lockedUntil) { setLockedUntil(0); setLockedEmail(''); }
    };
    tick();
    const timer=setInterval(tick,1000);
    return ()=>clearInterval(timer);
  },[lockedUntil]);
  const continueFromDetails = async ev => {
    ev.preventDefault();
    if (formLocked || busy) return;
    setBusy(true); setError('');
    try {
      await api('subscriptions/validate-vendor',{email:details.email.trim()});
      setStep(3);
    } catch(err) {
      setError(err.message);
      if (err.locked || err.status===429) {
        const seconds=Math.max(1,err.retryAfterSeconds||60);
        setLockedEmail(details.email.trim().toLowerCase());
        setLockedUntil(Date.now()+seconds*1000);
      }
    } finally { setBusy(false); }
  };
  const checkout = async () => {
    setBusy(true);setError('');
    try {
      const r=await api('subscriptions/checkout',{quoteId:quote.quoteId,plan,users:Number(users),country,code:code.trim(),
        owner:details,identityConsent:verify,termsAccepted:terms});
      const destination=r.nextUrl||r.checkoutUrl;
      if (!destination) throw Error('Checkout is currently unavailable.');
      saveCheckoutSession({plan,users:Number(users),country,countryName:countryName(country,locale.language),
        owner:details,monthlyTotal:quote.monthlyTotal,quoteId:quote.quoteId});
      location.assign(destination);
    } catch(err) { setError(err.message); setBusy(false); }
  };
  return e(ReactFragment,null,e('div',{className:'page-heading'},e('span',{className:'kicker'},'Subscription'),
    e('h1',null,step===1?'Choose your plan':step===2?'Ownership contact details':'Review and check out'),
    e('p',null,'Step '+step+' of 3')),
    config && !config.backendConfigured && notice('Subscriptions are temporarily unavailable. Please contact the KARSTATION team.'),
    paymentFailed && notice('Your last payment was not completed. Review your details and try checkout again.','error'),
    e('div',{className:'checkout-grid'},
      e('section',{className:'form-panel'},
        step===1 && e('form',{onSubmit:ev=>{ev.preventDefault();if(quote && !quoteError){setError('');setStep(2);}}},
          field('Subscription plan',e('select',{value:plan,onChange:ev=>setPlan(ev.target.value)},plans.map(p=>e('option',{key:p.name,value:p.name},p.name)))),
          field('Billing country',e('select',{value:country,required:true,onChange:ev=>setCountry(ev.target.value)},
            e('option',{value:''},'Select a country'),countryOptions(locale.language).map(c=>e('option',{key:c.code,value:c.code},countryFlag(c.code)+' '+c.name)))),
          field('Number of users',input({type:'number',min:1,max:10000,step:1,required:true,value:users,onChange:ev=>setUsers(ev.target.value)})),
          field('Fair Trade Auto discount code (optional)',input({type:'text',autoComplete:'off',value:code,maxLength:80,onChange:ev=>setCode(ev.target.value)})),
          code.trim() && quote?.codeValid && notice('Discount code verified.','success'),notice(quoteError,'error'),
          button('Continue',{type:'submit',disabled:!quote || !!quoteError})),
        step===2 && e('form',{onSubmit:continueFromDetails},
          field('First name',input({required:true,maxLength:100,autoComplete:'given-name',disabled:formLocked,value:details.firstName,onChange:update('firstName')})),
          field('Last name',input({required:true,maxLength:100,autoComplete:'family-name',disabled:formLocked,value:details.lastName,onChange:update('lastName')})),
          field('Work email',input({required:true,type:'email',maxLength:254,autoComplete:'email',disabled:formLocked,value:details.email,onChange:update('email')})),
          field('Contact number',input({required:true,type:'tel',maxLength:40,autoComplete:'tel',inputMode:'tel',disabled:formLocked,value:details.phone,onChange:update('phone')})),
          field(country==='LK'?'NIC number':'National identity number',input({required:true,maxLength:40,autoComplete:'off',disabled:formLocked,value:details.nic,onChange:update('nic')})),
          e('label',{className:'check'},input({type:'checkbox',required:true,disabled:formLocked,checked:verify,onChange:ev=>setVerify(ev.target.checked)}),
            e('span',null,'I wish to verify my details through the DRP and agree to pay USD 0.15 per verification attempt, in addition to my monthly subscription.',
              !locale.language.startsWith('en-') && h('small',{lang:'en',dir:'ltr',className:'original-text'},'I wish to verify my details through the DRP and agree to pay USD 0.15 per verification attempt, in addition to my monthly subscription.'))),
          notice(formLocked?lockCountdownMessage(remainSeconds):error,'error'),
          e('div',{className:'page-actions'},button('Back',{type:'button',className:'button secondary',onClick:()=>setStep(1)}),button(busy?'Checking…':'Continue',{type:'submit',disabled:busy||formLocked}))),
        step===3 && e('div',{className:'review'},
          e('h2',null,'Ownership contact'),e('p',null,details.firstName+' '+details.lastName),e('p',null,details.email),
          e('p',null,details.phone),
          e('p',null,'Identity verification requested'),
          config?.termsUrl && e('label',{className:'check'},input({type:'checkbox',checked:terms,onChange:ev=>setTerms(ev.target.checked)}),
            e('span',null,'I accept the ',e('a',{href:'/terms/',target:'_blank',rel:'noopener',className:'text-link'},'Terms and Conditions'),'.')),
          config?.localDev && config?.checkoutConfigured && !config?.paymentConfigured && notice('Local preview only — no payment is collected.','info'),
          !verify && notice('Return to step 2 and confirm identity verification to continue.','error'),
          !config?.checkoutConfigured && notice('Secure checkout is currently unavailable. Please contact KARSTATION.'),
          notice(error,'error'),e('div',{className:'page-actions'},button('Back',{className:'button secondary',onClick:()=>setStep(2)}),
            button(busy?'Continuing…':'Continue to secure payment',{disabled:busy||!verify||!quote||!config?.checkoutConfigured||(!!config?.termsUrl && !terms),onClick:checkout})))),
      e('aside',{className:'form-panel order-summary'},e('h2',null,'Order summary'),e('p',null,plan+(country?' · '+countryName(country):'')),
        e('dl',null,e('dt',null,'Users'),e('dd',null,String(users)),
          quote && e('dt',null,'Included users'),quote && e('dd',null,String(quote.includedUsers)),
          quote && e('dt',null,'Additional users'),quote && e('dd',null,String(quote.extraUsers)),
          quote && e('dt',null,'Additional user rate'),quote && e('dd',null,'USD '+(quote.extraRateCents/100).toFixed(2)),
          quote && quote.discountCents>0 && e('dt',null,'Discount'),quote && quote.discountCents>0 && e('dd',null,'USD '+(quote.discountCents/100).toFixed(2)),
          e('dt',null,'Monthly total'),
          e('dd',null,quote?'USD '+quote.monthlyTotal.toFixed(2):'Awaiting quote'),
          e('dt',null,'Verification per attempt'),e('dd',null,'USD 0.15')),
        e('p',null,'Verification is a one-time charge per attempt, separate from the monthly subscription.'))));
}
function paymentPageAllowed(pageUrl) {
  try {
    const page=new URL(pageUrl);
    const paycorp=page.protocol==='https:' && (page.hostname==='paycorp.lk' || page.hostname.endsWith('.paycorp.lk'));
    const local=(window.location.hostname==='127.0.0.1' || window.location.hostname==='localhost')
      && (page.hostname===window.location.hostname) && page.pathname==='/api/payments/dev-redirect';
    return paycorp || local;
  } catch { return false; }
}
function SubscriptionPayment({locale}) {
  const config=useConfig();
  const session=readCheckoutSession();
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState('');
  const [gatewayFailed,setGatewayFailed]=useState(false);
  useEffect(()=>{
    const params=new URLSearchParams(location.search);
    if (params.get('payment')==='failed') {
      setGatewayFailed(true);
      params.delete('payment');
      const search=params.toString();
      window.history.replaceState(null,'',location.pathname+(search?`?${search}`:''));
    }
  },[]);
  if (!session?.owner?.email) {
    return e(ReactFragment,null,
      e('div',{className:'page-heading'},e('h1',null,'Secure payment')),
      e('section',{className:'form-panel narrow'},
        e('p',null,'Your checkout details were not found in this browser.'),
        e('a',{href:'/account/signup/',className:'button primary'},'Return to subscription signup')));
  }
  const monthly=Number(session.monthlyTotal);
  const totalLabel=Number.isFinite(monthly) && monthly>0 ? `USD ${monthly.toFixed(2)}` : '—';
  const payNow=async()=>{
    setBusy(true);setError('');setGatewayFailed(false);
    try {
      const r=await api('subscriptions/payment-start',{});
      if (!r.paymentPageUrl || !paymentPageAllowed(r.paymentPageUrl)) throw Error('The payment page could not be opened.');
      location.assign(r.paymentPageUrl);
    } catch (err) {
      setError(err.message||'The payment page could not be opened.');
      setBusy(false);
    }
  };
  return e(ReactFragment,null,
    e('div',{className:'page-heading'},e('span',{className:'kicker'},'Subscription'),e('h1',null,'Secure payment'),
      e('p',null,'Step 4 of 4 · Pay through our payment partner')),
    e('div',{className:'checkout-grid subscription-payment-page'},
      e('section',{className:`form-panel subscription-payment-card${gatewayFailed?' subscription-payment-card--failed':''}`},
        gatewayFailed && e('div',{className:'notice error',role:'alert'},
          e('h2',null,'Payment failed'),
          e('p',null,'Your payment could not be completed. No money was taken. You can try again below.')),
        e('div',{className:'subscription-payment-plan-header'},
          e('p',{className:'subscription-payment-plan-name'},(session.plan||'Plan')+' plan'),
          e('p',{className:'subscription-payment-plan-total'},totalLabel)),
        e('div',{className:'subscription-payment-form'},
          e('p',{className:'subscription-payment-intro'},
            'Pay securely through our payment partner. You will be redirected to Paycorp to enter your card details.'),
          button(busy?'Opening payment…':'Pay now',{className:'button primary subscription-payment-submit',disabled:busy||!config?.paymentConfigured,onClick:payNow}),
          notice(error,'error'),
          e('p',{className:'fine subscription-payment-secure'},'🔒 Your card details are entered only on the secure gateway page.')),
        e('div',{className:'page-actions'},
          e('a',{href:'/account/signup/?payment=failed',className:'button secondary'},'Back to signup'))),
      e('aside',{className:'form-panel order-summary'},
        e('h2',null,'Payment summary'),
        e('p',null,(session.plan||'')+(session.countryName?` · ${session.countryName}`:'')),
        e('dl',null,
          e('dt',null,'Work email'),e('dd',null,session.owner.email),
          e('dt',null,'Monthly total'),e('dd',null,totalLabel)))));
}
function SubscriptionPaymentGateway() {
  useEffect(()=>{
    const url=readPaycorpCheckoutUrl();
    if (!url || !paymentPageAllowed(url)) {
      location.replace('/account/subscription-payment/?payment=failed');
      return;
    }
    location.replace(url);
  },[]);
  return e('section',{className:'form-panel narrow'},
    e('p',{role:'status'},'Redirecting to secure payment…'),
    e('a',{href:'/account/subscription-payment/',className:'button secondary'},'Back'));
}
function Login({reset=false}) {
  const config=useConfig();
  const [email,setEmail]=useState(''),[password,setPassword]=useState(''),[error,setError]=useState(''),[message,setMessage]=useState(''),[busy,setBusy]=useState(false);
  const submit=async ev=>{
    ev.preventDefault();setBusy(true);setError('');setMessage('');
    try {
      const r=await api(reset?'auth/reset':'auth/login',reset?{email}:{email,password});
      setPassword('');
      if(reset) setMessage('If the address is registered, you will receive reset instructions.');
      else if(r.sessionUrl) location.assign(r.sessionUrl);
      else if(r.subscribed===false) location.assign(r.redirectTo||'/account/signup/');
      else location.assign(r.redirectTo||'/account/');
    } catch(err) { setError(err.message); } finally { setBusy(false); }
  };
  return e(ReactFragment,null,e('div',{className:'page-heading'},e('h1',null,reset?'Reset password':'Log in')),
    e('section',{className:'form-panel narrow'},
      config && (!config.backendConfigured || !config.recaptchaConfigured) && notice('Account access is temporarily unavailable. Please contact support.'),
      e('form',{onSubmit:submit},field('Email address',input({type:'email',required:true,autoComplete:'username',value:email,onChange:ev=>setEmail(ev.target.value)})),
        !reset && field('Password',input({type:'password',required:true,autoComplete:'current-password',value:password,onChange:ev=>setPassword(ev.target.value)})),
        notice(error,'error'),notice(message,'success'),button(busy?'Please wait…':reset?'Send reset instructions':'Log in',{type:'submit',disabled:busy||!config?.backendConfigured||!config?.recaptchaConfigured})),
      e('div',{className:'page-actions'},reset?link('login','Back to log in','text-link'):link('reset','Forgot password?','text-link'),link('signup','Subscribe','text-link'))));
}
function PaymentSuccess() {
  const params=new URLSearchParams(location.search);
  const payment=params.get('payment');
  const [outcome,setOutcome]=useState(payment==='failed'?'failed':payment==='success'?'checking':'missing');
  const [setupError,setSetupError]=useState('');
  const [credentialsEmailed,setCredentialsEmailed]=useState(false);
  const [busy,setBusy]=useState(false);
  const session=readCheckoutSession();
  const email=session?.owner?.email?.trim()||'';
  const runSetup=async()=>{
    setBusy(true);setSetupError('');
    const result=await finalizeSubscriptionAfterPayment(email);
    setBusy(false);
    if (result.ok && result.credentialsEmailed) { setCredentialsEmailed(true); setOutcome('done'); return; }
    if (result.ok && !result.credentialsEmailed) {
      setSetupError(result.provisionWarning||'Login details could not be emailed yet.');
      setOutcome('provision-failed');
      return;
    }
    setSetupError(result.error||'Account setup did not finish.');
    setOutcome('provision-failed');
  };
  useEffect(()=>{
    if (payment!=='success') return;
    if (wasSubscriptionProvisionCompleted()) { setCredentialsEmailed(true); setOutcome('done'); return; }
    if (!readCheckoutSession()?.owner?.email) { setOutcome('missing-profile'); return; }
    let live=true;
    (async()=>{if(live) await runSetup();})();
    return ()=>{live=false;};
  },[]);
  const copy={
    checking:{title:'Finishing your subscription',message:'Payment succeeded. Setting up your vendor account and sending login details by email…'},
    done:{title:'Payment successful!',message:credentialsEmailed && email
      ?`Your vendor account is pending admin approval. A temporary username and password were emailed to ${email}. You can sign in after approval using those credentials.`
      :'Your vendor account request was submitted. Login details will be emailed to your work address.'},
    'provision-failed':{title:'Account setup needs another try',message:setupError||'Your payment went through, but vendor credentials or the admin approval request did not complete.'},
    failed:{title:'Payment was not completed',message:'The gateway did not approve this payment. Your signup details are still available — you can return to checkout and try again.'},
    missing:{title:'No payment to show',message:'This page opens after the payment gateway returns a result.'},
    'missing-profile':{title:'Checkout details missing',message:'Open subscription signup in this browser, complete payment again, or contact KARSTATION support with your payment confirmation.'}
  }[outcome]||{title:'Payment',message:''};
  const mark=outcome==='done'?'✓':outcome==='failed'?'!':outcome==='checking'||busy?'…':'';
  return e(ReactFragment,null,
    e('section',{className:'payment-result','data-outcome':outcome},
      e('article',{className:'form-panel payment-result-card','aria-live':'polite'},
        mark && e('p',{className:'payment-mark','aria-hidden':'true'},mark),
        e('h1',null,copy.title),
        e('p',null,copy.message),
        session && outcome==='done' && e('dl',{className:'example-details'},
          e('dt',null,'Plan'),e('dd',null,session.plan||'—'),
          e('dt',null,'Work email'),e('dd',null,email||'—'),
          session.monthlyTotal!=null && e('dt',null,'Monthly total'),session.monthlyTotal!=null && e('dd',null,'USD '+Number(session.monthlyTotal).toFixed(2))),
        e('div',{className:'page-actions'},
          outcome==='provision-failed' && button(busy?'Working…':'Retry account setup',{disabled:busy,onClick:runSetup}),
          (outcome==='failed' || outcome==='missing-profile') && e('a',{href:'/account/subscription-payment/?payment=failed',className:'button primary'},'Try payment again'),
          outcome!=='checking' && outcome!=='done' && e('a',{href:'/',className:'button secondary'},'Back to homepage'),
          outcome==='done' && link('pricing','View plans','button primary')))));
}
function Legal({privacy=false}) {
  const c=useConfig(), url=privacy?c?.privacyUrl:c?.termsUrl;
  return e(ReactFragment,null,e('div',{className:'page-heading'},e('h1',null,privacy?'Privacy statement':'Terms and conditions')),
    e('section',{className:'form-panel narrow'},url?e('a',{href:url,className:'text-link'},'Read the current '+(privacy?'privacy statement':'terms and conditions')):
      e('p',null,'The current document is unavailable. Contact ',e('a',{href:'mailto:info@karstation.com',className:'text-link'},'info@karstation.com'),'.')));
}
function Account() {
  const [state,setState]=useState(null),[error,setError]=useState('');
  useEffect(()=>{api('auth/session').then(setState).catch(err=>setError(err.message));},[]);
  const logout=async()=>{try{await api('auth/logout',{});location.assign(routes.login);}catch(err){setError(err.message);}};
  return e(ReactFragment,null,e('div',{className:'page-heading'},e('h1',null,'Your account')),
    notice(error,'error'),state && (state.authenticated?
      e('section',{className:'form-panel narrow'},e('p',null,'You are signed in'+(state.displayName?' as '+state.displayName:'')+'.'),
        state.appUrl && e('a',{href:state.appUrl,className:'button primary'},'Open KARSTATION'),button('Log out',{onClick:logout})):
      link('login','Log in','button primary')));
}
export function Root() {
  const config=useConfig();
  const locale=useLocale(config);
  activeTranslation=locale.t;
  let path=location.pathname;
  if(path==='/') return h(HomePage,{locale});
  let content;
  if(path===routes.pricing) content=e(Pricing);
  else if(path==='/account/signup/') content=e(Signup,{locale});
  else if(path===routes.login) content=e(Login);
  else if(path===routes.reset) content=e(Login,{reset:true});
  else if(path==='/account/') content=e(Account);
  else if(path===routes.terms) content=e(Legal);
  else if(path===routes.privacy) content=e(Legal,{privacy:true});
  else if(path==='/account/subscription-payment/gateway/') content=e(SubscriptionPaymentGateway);
  else if(path==='/account/subscription-payment/') content=e(SubscriptionPayment,{locale});
  else if(path==='/account/payment-success/') content=e(PaymentSuccess);
  else content=e(InfoPage,{path,locale});
  return e(Frame,{locale},content);
}
const rootElement=document.getElementById('root');
export const appRoot=rootElement?createRoot(rootElement):null;
appRoot?.render(e(Root));
