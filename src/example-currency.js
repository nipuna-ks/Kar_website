// Currency assignments come from ICU territory data, with newer changes
// to Bulgaria, Zimbabwe and the Caribbean guilder applied explicitly.
import countryCurrencies from "./data/country-currencies.json" with { type: "json" };

// These are example amount scales for a small automotive business.
// They are editorial values and do not represent exchange rates.
const demoScales = {
  AED: 36000, AUD: 15000, BDT: 1200000, BRL: 50000, CAD: 14000,
  CHF: 8500, CLP: 9000000, CNY: 72000, COP: 40000000, CZK: 230000,
  DKK: 65000, EGP: 500000, EUR: 9300, GBP: 8000, GHS: 120000,
  HKD: 78000, HUF: 3500000, IDR: 155000000, INR: 850000, JPY: 1500000,
  KES: 1300000, KRW: 14000000, LKR: 3100000, MAD: 100000, MXN: 180000,
  MYR: 44000, NGN: 15000000, NOK: 100000, NPR: 1350000, NZD: 17000,
  OMR: 4000, PEN: 38000, PHP: 570000, PKR: 2800000, PLN: 40000,
  QAR: 36000, RON: 46000, SAR: 37500, SEK: 105000, SGD: 13500,
  THB: 350000, TRY: 360000, TWD: 320000, TZS: 26000000, UGX: 37000000,
  USD: 10000, VND: 250000000, XAF: 6000000, XOF: 6000000, ZAR: 180000,
};

export function exampleCurrency(country) {
  return Object.hasOwn(countryCurrencies, country) ? countryCurrencies[country] : country ? "USD" : "LKR";
}

export function exampleCurrencyScale(currency) {
  return (demoScales[currency] || 10000) / demoScales.LKR;
}

export function exampleCurrencyFormat(locale, currency) {
  return new Intl.NumberFormat(locale, {
    style: "currency", currency, currencyDisplay: "code", maximumFractionDigits: 0,
  });
}
