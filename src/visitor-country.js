import { createContext } from "react";
// Country associations from the public-domain IANA tz database (zone.tab).
import timezoneCountries from "./data/timezone-countries.json";
import markets from "./data/pricing-markets.json";

export const VisitorCountry = createContext("");
export const SubscriptionConnection = createContext({ status: "unchecked" });

const premiumCountries = new Set(markets.premiumCountries);

export function pricingRegion(country) {
  if (!country || country === "LK") return "lk";
  return premiumCountries.has(country) ? "premium" : "international";
}

export function countryName(country) {
  if (!country) return "";
  return typeof Intl.DisplayNames === "function"
    ? new Intl.DisplayNames(["en"], { type: "region" }).of(country)
    : country;
}


function localeRegion(locale) {
  try {
    const region = new Intl.Locale(locale).region || "";
    return /^[A-Z]{2}$/.test(region) ? region : "";
  } catch {
    return "";
  }
}

export function inferCountry(timeZone, locales) {
  const matchingCountries = timezoneCountries[timeZone] || [];
  if (matchingCountries.length === 1) return matchingCountries[0];

  return locales.map(localeRegion).find((region) =>
    region && (!matchingCountries.length || matchingCountries.includes(region))
  ) || "";
}

export function detectVisitorCountry() {
  const edgeCountry = document.querySelector('meta[name="karstation-country"]')?.content;
  if (/^[A-Z]{2}$/.test(edgeCountry || "") && edgeCountry !== "XX") return edgeCountry;

  const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  return inferCountry(timeZone, [...(navigator.languages || []), navigator.language]);
}
