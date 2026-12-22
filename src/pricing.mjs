import {isCountry} from './countries.mjs';

// All amounts are integer US cents. Rates are per additional user per month.
// The listed-market schedule is retained for calculation only, not published in Terms.
export const listedMarkets = new Set('AD AL AT AX BA BE BG BY CH CY CZ DE DK EE ES FI FO FR GB GG GI GR HR HU IE IM IS IT JE LI LT LU LV MC MD ME MK MT NL NO PL PT RO RS RU SE SI SJ SK SM TR UA VA XK US AU NZ'.split(' '));
export const planRules = Object.freeze({
  Starter:Object.freeze({base:2500,included:1,discount:1000,extra:[1500,6500,3500]}),
  Growth:Object.freeze({base:6000,included:10,discount:2500,extra:[350,1300,650]}),
  Enterprise:Object.freeze({base:10000,included:20,discount:3500,extra:[217,967,317]})
});
export const verificationFeeCents=15;
export function marketIndex(country) {
  if (!isCountry(country)) throw Error('Unsupported country.');
  return country==='LK'?0:listedMarkets.has(country)?1:2;
}
export function calculatePrice({plan,users,country,discountVerified=false}) {
  const p=Object.hasOwn(planRules,plan)?planRules[plan]:null;
  if (!p || !Number.isInteger(users) || users<1 || users>10000 || typeof discountVerified!=='boolean') throw Error('Invalid selection.');
  const extraUsers=Math.max(0,users-p.included), extraRate=p.extra[marketIndex(country)];
  const discount=discountVerified?p.discount:0;
  return {baseCents:p.base,includedUsers:p.included,extraUsers,extraRateCents:extraRate,
    discountCents:discount,monthlyTotalCents:p.base-discount+extraUsers*extraRate,verificationFeeCents};
}
