import {planRules} from './pricing.mjs';
export const routes = {
  home:'/', types:'/network.html', process:'/how-it-works.html', benefits:'/value.html',
  features:'/features/', pricing:'/pricing/', contact:'/contact/', solutions:'/solutions/',
  resources:'/resources/', privacy:'/privacy/', terms:'/terms/', signup:'/account/signup/?open=1',
  login:'/account/login/', reset:'/account/reset/'
};
export const navigation = [
  ['Home','home'], ['Business types','types'], ['How it works','process'],
  ['Workshop benefits','benefits'], ['Features','features'],
  ['Subscription Plans','pricing'], ['Contact Us','contact']
];
export const explore = [
  { title:'How it works', text:'Follow a repair through the people and decisions that move it forward.',
    label:'Open the repair walkthrough', route:'process', suffix:'#repair-example', icon:'workflow' },
  { title:'Business types', text:'Find where your workshop, dealership, parts business or inspection and certification centre fits in the network.',
    label:'Explore business types', route:'types', suffix:'#participate', icon:'grid' },
  { title:'Workshop benefits', text:'See what changes for your team and customers in the workshop.',
    label:'Explore workshop benefits', route:'benefits', icon:'chart' },
  { title:'Features', text:'Browse what KARSTATION can do, from estimates and job cards to stock and reporting.',
    label:'Explore features', route:'features', icon:'document' }
];
export const plans = [
  { name:'Starter', description:'For one person handling estimates, jobs and invoices.' },
  { name:'Growth', description:'For service teams sharing jobs, stock and customer updates.', recommended:true },
  { name:'Enterprise', description:'For businesses running large-scale operations.' }
].map(p=>({...p,price:planRules[p.name].base/100,discount:planRules[p.name].discount/100}));
export const hero = {
  eyebrow:'Automotive business automation',
  title:'One command centre for your entire automotive business.',
  description:'From the first booking to the final tax invoice, manage every step in one place. Connect your team, customers and suppliers, and see where you can save time, protect margins and grow your profits.'
};
export const footerGroups = [
  ['Platform',[['Automotive ecosystem','types'],['How it works','process'],['Solutions','solutions'],['Subscription Plans','pricing']]],
  ['Company',[['Resources','resources'],['Contact Us','contact']]],
  ['Legal',[['Privacy Statement','privacy'],['Terms and Conditions','terms']]]
];
export const si = {
  'Home':'මුල් පිටුව', 'Business types':'ව්‍යාපාර වර්ග', 'How it works':'ක්‍රියා කරන ආකාරය',
  'Workshop benefits':'වැඩමුළුවට ලැබෙන ප්‍රතිලාභ', 'Features':'විශේෂාංග',
  'Subscription Plans':'දායකත්ව සැලසුම්', 'Contact Us':'අමතන්න',
  'Automotive business automation':'මෝටර් රථ ව්‍යාපාර ස්වයංක්‍රීයකරණය',
  'One command centre for your entire automotive business.':'ඔබේ සමස්ත මෝටර් රථ ව්‍යාපාරයට එකම මෙහෙයුම් මධ්‍යස්ථානයක්.',
  'From the first booking to the final tax invoice, manage every step in one place. Connect your team, customers and suppliers, and see where you can save time, protect margins and grow your profits.':'පළමු වෙන්කරවා ගැනීමේ සිට අවසන් බදු ඉන්වොයිසිය දක්වා සෑම පියවරක්ම එකම තැනක කළමනාකරණය කරන්න. ඔබේ කණ්ඩායම, පාරිභෝගිකයන් සහ සැපයුම්කරුවන් සම්බන්ධ කර කාලය ඉතිරි කරගත හැකි සහ ලාභ වැඩි කළ හැකි අවස්ථා හඳුනාගන්න.',
  'Subscribe':'දායක වන්න', 'Compare plans':'සැලසුම් සසඳන්න', 'Follow a repair':'අලුත්වැඩියාවක් බලන්න',
  'Explore KARSTATION':'KARSTATION ගවේෂණය කරන්න',
  'Follow a repair through the people and decisions that move it forward.':'අලුත්වැඩියාව ඉදිරියට ගෙන යන පුද්ගලයන් සහ තීරණ හරහා එහි ගමන බලන්න.',
  'Find where your workshop, dealership, parts business or inspection and certification centre fits in the network.':'ඔබේ වැඩමුළුව, අලෙවි නියෝජිත ආයතනය, අමතර කොටස් ව්‍යාපාරය හෝ පරීක්ෂණ හා සහතික මධ්‍යස්ථානය ජාලයට ගැළපෙන ආකාරය දැනගන්න.',
  'See what changes for your team and customers in the workshop.':'වැඩමුළුවේදී ඔබේ කණ්ඩායමට සහ පාරිභෝගිකයන්ට ලැබෙන වෙනස බලන්න.',
  'Browse what KARSTATION can do, from estimates and job cards to stock and reporting.':'ඇස්තමේන්තු සහ වැඩ කාඩ්පත්වල සිට තොග හා වාර්තාකරණය දක්වා KARSTATION විශේෂාංග බලන්න.',
  'Open the repair walkthrough':'අලුත්වැඩියා ක්‍රියාවලිය බලන්න', 'Explore business types':'ව්‍යාපාර වර්ග බලන්න',
  'Explore workshop benefits':'ප්‍රතිලාභ බලන්න', 'Explore features':'විශේෂාංග බලන්න',
  'Sign Up':'ලියාපදිංචි වන්න', 'Log in':'පිවිසෙන්න', 'Recommended for growing teams':'වර්ධනය වන කණ්ඩායම් සඳහා නිර්දේශිතයි',
  'For one person handling estimates, jobs and invoices.':'ඇස්තමේන්තු, වැඩ සහ ඉන්වොයිසි කළමනාකරණය කරන එක් අයෙකු සඳහා.',
  'For service teams sharing jobs, stock and customer updates.':'වැඩ, තොග සහ පාරිභෝගික යාවත්කාලීන කිරීම් බෙදාගන්නා සේවා කණ්ඩායම් සඳහා.',
  'For businesses running large-scale operations.':'විශාල පරිමාණ මෙහෙයුම් පවත්වාගෙන යන ව්‍යාපාර සඳහා.',
  'off the standard monthly price for eligible Fair Trade Auto businesses. Eligibility is confirmed before billing.':'සුදුසුකම් ලත් Fair Trade Auto ව්‍යාපාර සඳහා සම්මත මාසික මිලෙන් වට්ටමකි. බිල්පත් නිකුත් කිරීමට පෙර සුදුසුකම් තහවුරු කෙරේ.',
  'All prices are in US dollars.':'සියලු මිල ගණන් එක්සත් ජනපද ඩොලර්වලින් දැක්වේ.',
  'month':'මාසය', 'Cookie settings':'කුකී සැකසුම්', 'Close':'වසන්න', 'Menu':'මෙනුව',
  'Platform':'වේදිකාව', 'Company':'සමාගම', 'Legal':'නීතිමය', 'Resources':'සම්පත්',
  'Solutions':'විසඳුම්', 'Automotive ecosystem':'මෝටර් රථ පරිසර පද්ධතිය',
  'Privacy Statement':'පෞද්ගලිකත්ව ප්‍රකාශය', 'Terms and Conditions':'නියමයන් සහ කොන්දේසි',
  'Built around the vehicle.':'වාහනය කේන්ද්‍ර කර ගොඩනගා ඇත.',
  'Language':'භාෂාව', 'Light mode':'ආලෝක මාදිලිය', 'Dark mode':'අඳුරු මාදිලිය'
};
export function translate(text, language) { return language === 'si' ? si[text] || text : text; }
export function priceLabel(plan, discounted) { return discounted ? plan.price - plan.discount : plan.price; }
