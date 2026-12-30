import assert from "node:assert/strict";
import test from "node:test";
import { baseLanguage, countryLanguageAction, languageDirection, languageOptions, regionalEnglishCopy, regionalEnglishLocale, selectLanguage, translationSource } from "../src/site-locale.js";
import { sinhalaCopy } from "../src/sinhala-copy.js";
import { uiTranslations } from "../src/data/ui-translations.js";

test("selects a local language and uses browser preferences within multilingual countries", () => {
  for (const [country, language] of Object.entries({
    FR: "fr", DE: "de", ES: "es", JP: "ja", BR: "pt", AE: "ar", LK: "si",
    GB: "en", US: "en", AU: "en", NZ: "en", IN: "hi", TW: "zh-Hant",
  })) assert.equal(selectLanguage(country), language, country);
  assert.equal(selectLanguage("FR", ["en-US"]), "fr");
  assert.equal(selectLanguage("LK", ["ta-LK", "en"]), "ta");
  assert.equal(selectLanguage("CA", ["fr-CA", "en-US"]), "fr");
  assert.equal(selectLanguage("", ["es-MX"]), "es");
  assert.equal(selectLanguage("XX"), "en");
});

test("includes an English override, respects script and provides core local labels", () => {
  assert.equal(baseLanguage("zh-HK"), "zh-Hant");
  assert.equal(languageDirection("ar"), "rtl");
  assert.deepEqual(languageOptions("LK", "ta").slice(0, 3), ["en", "ta", "si"]);
  for (const language of ["si", "ta", "fr", "de", "es", "ar"]) {
    assert.ok(uiTranslations[language]["Business types"]);
    assert.ok(uiTranslations[language]["One command center for your automotive business."]);
  }
});

test("labels the language switch in the detected country’s language", () => {
  assert.deepEqual(countryLanguageAction("LK"), { text: "භාෂාව මාරු කරන්න", lang: "si", dir: "ltr" });
  assert.deepEqual(countryLanguageAction("FR"), { text: "Changer de langue", lang: "fr", dir: "ltr" });
  assert.deepEqual(countryLanguageAction("AE"), { text: "تغيير اللغة", lang: "ar", dir: "rtl" });
  assert.deepEqual(countryLanguageAction("TW"), { text: "切換語言", lang: "zh-Hant", dir: "ltr" });
  assert.deepEqual(countryLanguageAction(""), { text: "Switch language", lang: "en", dir: "ltr" });
});


test("selects regional English from the country's primary language and localises spelling", () => {
  for (const country of ["US", "GB", "CA", "AU", "NZ", "IE", "ZA", "SG"]) {
    assert.equal(regionalEnglishLocale(country), `en-${country}`);
  }
  for (const country of ["LK", "FR", "IN", "", "XX"]) assert.equal(regionalEnglishLocale(country), "");
  const text = "Authorised centres check tyres and tyre condition.";
  assert.equal(regionalEnglishCopy(text, "en-US"), "Authorized centers check tires and tire condition.");
  assert.equal(regionalEnglishCopy(text, "en-CA"), "Authorised centres check tires and tire condition.");
  assert.equal(regionalEnglishCopy(text, "en-AU"), text);
});


test("reviewed menu, cookie and automotive copy is available in every bundled locale", () => {
  const messages = ["Businesses", "Workflow", "Job cards", "Estimates", "Inspection and certification centres",
    "Allow optional cookies", "Decline optional cookies", "Confirm free subscription"];
  for (const language of Object.keys(uiTranslations)) {
    for (const message of messages) {
      const translated = language === "si" ? sinhalaCopy(message) : uiTranslations[language][message];
      assert.ok(translated && translated !== message, `${language}: ${message}`);
    }
  }
  assert.notEqual(uiTranslations["zh-Hant"]["Decline optional cookies"], uiTranslations.zh["Decline optional cookies"]);
  assert.equal(translationSource("Jobs"), "Vehicle service and repair jobs");
  assert.equal(translationSource("Fitment"), "Parts compatibility with the vehicle");
  assert.equal(translationSource("Pricing"), "Pricing");
});
