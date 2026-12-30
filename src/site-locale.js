import countries from "./data/country-languages.json" with { type: "json" };
import switchLabels from "./data/language-switch-labels.json" with { type: "json" };

const messageNames = ["en", "si", "ta", "fr", "de", "es", "it", "pt", "ar", "hi", "nl", "ja", "zh", "id", "ko", "ru", "tr"];
const rtlLanguages = new Set(["ar", "fa", "he", "ps", "ur", "yi", "sd", "dv", "ug", "ckb"]);

export function baseLanguage(tag) {
  if (!tag) return "";
  const [base, script] = tag.replaceAll("_", "-").split("-");
  return base.toLowerCase() === "zh" && /^(Hant|TW|HK|MO)$/i.test(script || "") ? "zh-Hant" : base.toLowerCase();
}

export function regionalEnglishLocale(country) {
  return countries[country]?.[0] === "en" ? `en-${country}` : "";
}

const americanSpelling = {
  authorised: "authorized", authorisation: "authorization",
  centre: "center", centres: "centers", colour: "color", colours: "colors",
  fulfilment: "fulfillment", labour: "labor", licence: "license",
  licences: "licenses", tyre: "tire", tyres: "tires",
};

export function regionalEnglishCopy(message, locale) {
  if (locale === "en-CA") {
    return message.replace(/\btyres?\b/gi, word => word[0] + "ire" + word.slice(4));
  }
  if (locale !== "en-US") return message;
  return message.replace(/\b(?:authorised|authorisation|centres?|colours?|fulfilment|labour|licences?|tyres?)\b/gi, word => {
    const spelling = americanSpelling[word.toLowerCase()];
    return /^[A-Z]/.test(word) ? spelling[0].toUpperCase() + spelling.slice(1) : spelling;
  });
}

// Supply complete automotive terms when the visible English label is ambiguous in isolation.
const contextualTranslationSources = {
  "Jobs": "Vehicle service and repair jobs",
  "Job cards": "Vehicle repair work orders",
  "Estimates": "Repair cost estimates",
  "Fitment": "Parts compatibility with the vehicle",
  "Vehicle fitment": "Compatibility of parts with specific vehicles",
  "Workshop benefits": "Benefits for vehicle repair businesses",
  "Stock": "Parts inventory",
  "Retention": "Customer retention",
  "Release": "Vehicle handover to the customer",
};

export function translationSource(message) {
  return Object.hasOwn(contextualTranslationSources, message) ? contextualTranslationSources[message] : message;
}

export function selectLanguage(country, preferences = []) {
  const local = (countries[country] || []).map(baseLanguage);
  if (!local.length) return baseLanguage(preferences[0]) || "en";
  return preferences.map(baseLanguage).find(language => local.includes(language)) || local[0];
}

export function languageOptions(country, active) {
  return [...new Set(["en", active, ...(countries[country] || []).slice(0, 12).map(baseLanguage), ...messageNames])];
}

export function languageLabel(language) {
  try {
    return new Intl.DisplayNames([language], { type: "language" }).of(language);
  } catch {
    return language;
  }
}

export function languageDirection(language) {
  return rtlLanguages.has(language) ? "rtl" : "ltr";
}

export function countryLanguageAction(country) {
  const localLanguage = selectLanguage(country);
  const lang = Object.hasOwn(switchLabels, localLanguage) ? localLanguage : "en";
  return { text: switchLabels[lang], lang, dir: languageDirection(lang) };
}
