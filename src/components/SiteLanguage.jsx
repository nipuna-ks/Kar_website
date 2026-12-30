import React, { createContext, useContext, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { baseLanguage, languageDirection, regionalEnglishCopy, regionalEnglishLocale, selectLanguage, translationSource } from "../site-locale.js";
import sinhalaRegions from "../data/sinhala-regions.json";
import { sinhalaCopy } from "../sinhala-copy.js";
import { uiTranslations } from "../data/ui-translations.js";
import { isLocalLanguage, translateLegalSections } from "../legal-translation.js";

export const ukEnglish = "en-GB";
const preferenceKey = "karstation-site-language";
const emptyText = () => "";
const noSubscription = () => () => {};
const Locale = createContext(null);

function createTranslator(language) {
  const results = new Map();
  const listeners = new Set();
  const waiting = new Set();
  let engine;
  let started;
  let disposed = false;

  function request(text) {
    if (language === "en" || language === "si" || text.length > 1000 || !/[a-z]{2}/i.test(text) || results.has(text)) return;
    if (!engine) {
      waiting.add(text);
      return;
    }
    results.set(text, "");
    engine.translate(translationSource(text)).then(result => {
      if (disposed || !result.trim()) return;
      results.set(text, result.trim());
      listeners.forEach(listener => listener());
    }).catch(() => {});
  }

  async function start(fromGesture = false) {
    if (disposed || language === "en" || language === "si" || typeof globalThis.Translator?.create !== "function") return;
    if (engine || started) return started;
    const options = { sourceLanguage: "en", targetLanguage: language };

    try {
      if (!fromGesture) {
        if (await Translator.availability(options) !== "available" || disposed || engine || started) return started;
      }
      // Start downloads in the click handler so the browser receives the user gesture.
      started = Translator.create(options).then(translator => {
        if (disposed) {
          translator.destroy();
          return;
        }
        engine = translator;
        waiting.forEach(request);
        waiting.clear();
      }).catch(() => {}).finally(() => {
        started = null;
      });
      return started;
    } catch {
      // If on-device translation is unavailable, keep the bundled copy.
    }
  }

  return {
    get: text => results.get(text) || "",
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    request,
    start,
    async translateDocument(sections, signal) {
      await start();
      signal.throwIfAborted();
      if (!engine || disposed) return null;
      return translateLegalSections(sections, text => engine.translate(text), signal);
    },
    dispose() {
      disposed = true;
      engine?.destroy();
      listeners.clear();
      waiting.clear();
    },
  };
}

export function SiteLanguage({ country, children }) {
  const [manual, setManual] = useState(ukEnglish);
  const englishTitle = useRef(null);
  const [preferences, setPreferences] = useState([]);
  const countryLanguage = selectLanguage(country);
  const selectedLanguage = { country: countryLanguage, local: selectLanguage(country, preferences) }[manual] ?? manual;
  const regionalLocale = regionalEnglishLocale(country);
  const canChangeLanguage = Boolean(country && !regionalLocale);
  const locale = regionalLocale || (selectedLanguage === "en" ? ukEnglish : selectedLanguage);
  const language = baseLanguage(locale) === "en" ? "en" : locale;
  const countryTranslator = useMemo(() => createTranslator(countryLanguage), [countryLanguage]);
  const translator = useMemo(
    () => language === countryLanguage ? countryTranslator : createTranslator(language),
    [language, countryLanguage, countryTranslator],
  );

  useEffect(() => {
    setPreferences(navigator.languages || [navigator.language]);
    const params = new URLSearchParams(window.location.search);
    const fromLink = params.get("siteLanguage") || (params.get("lockLanguage") === "si" ? "si" : "");
    const linkedLanguage = isLocalLanguage(fromLink) ? fromLink : "";
    try {
      const stored = sessionStorage.getItem(preferenceKey);
      if (linkedLanguage) {
        sessionStorage.setItem(preferenceKey, linkedLanguage);
      } else if (stored === "en") {
        setManual(ukEnglish);
      } else if ([ukEnglish, "country", "local"].includes(stored) || isLocalLanguage(stored)) {
        setManual(stored);
      }
    } catch {
      // A language explicitly carried by a link also works without storage.
    }
    if (linkedLanguage) setManual(linkedLanguage);
  }, []);

  useEffect(() => () => countryTranslator.dispose(), [countryTranslator]);

  useEffect(() => {
    void translator.start();
    if (translator !== countryTranslator) return () => translator.dispose();
  }, [translator, countryTranslator]);

  useEffect(() => {
    document.documentElement.lang = locale;
    englishTitle.current ??= document.title;
    document.title = language === "si" ? sinhalaCopy(englishTitle.current) : regionalEnglishCopy(englishTitle.current, locale);
  }, [language, locale]);

  function choose(value) {
    if (!canChangeLanguage) return;
    if (value === "country") void countryTranslator.start(true);
    setManual(value);
    try {
      sessionStorage.setItem(preferenceKey, value);
    } catch {
      // The chosen language stays active on the current page.
    }
  }

  return (
    <Locale.Provider value={{ language, locale, canChangeLanguage, choose, translator }}>{children}</Locale.Provider>
  );
}

export function useLocalizedMessage(message, automatic = true) {
  const { language = "en", locale = ukEnglish, translator } = useContext(Locale) || {};
  const key = message.trim();
  const bundled = language === "si" ? (sinhalaCopy(key) !== key ? sinhalaCopy(key) : "")
    : Object.hasOwn(uiTranslations[language] || {}, key) ? uiTranslations[language][key] : "";
  const translated = useSyncExternalStore(translator?.subscribe || noSubscription, () => translator?.get(key) || "", emptyText);

  useEffect(() => {
    if (automatic && !bundled && key) translator?.request(key);
  }, [automatic, bundled, key, translator]);

  if (language === "en") return { text: regionalEnglishCopy(message, locale), lang: locale, dir: "ltr" };

  const value = bundled || (automatic && translated);
  return value
    ? { text: message.replace(key, () => value), lang: language, dir: languageDirection(language) }
    : { text: message, lang: "en", dir: "ltr" };
}

export function LocalizedText({ message }) {
  const { language = "en" } = useContext(Locale) || {};
  const { text, lang, dir } = useLocalizedMessage(message);
  return language === "en" && baseLanguage(lang) === "en" ? text : <span lang={lang} dir={dir}>{text}</span>;
}

export function useSiteCopy() {
  const { language = "en", locale = language, canChangeLanguage = false, choose } = useContext(Locale) || {};
  function copy(message, values = {}) {
    const translated = language === "si" ? sinhalaCopy(message) : uiTranslations[language]?.[message] || regionalEnglishCopy(message, locale);
    return translated.replace(/\{([a-z]+)\}/g, (match, name) => Object.hasOwn(values, name) ? values[name] : match);
  }
  function region(code, fallback = "") {
    if (!code) return fallback;
    if (language === "si" && Object.hasOwn(sinhalaRegions, code)) return sinhalaRegions[code];
    try { return new Intl.DisplayNames([locale], { type: "region", fallback: "none" }).of(code) || fallback; }
    catch { return fallback; }
  }
  return { copy, language, locale, region, canChangeLanguage, choose };
}

export function SiteLocalizedElement({ as: Tag, children, ...props }) {
  const { copy } = useSiteCopy();
  for (const key of ["alt", "aria-label", "placeholder", "title"]) {
    if (typeof props[key] === "string") props[key] = copy(props[key]);
  }
  if (Tag === "option" && typeof children === "string") {
    props.value ??= children;
    children = copy(children);
  }
  return <Tag {...props}>{children}</Tag>;
}

export function EnglishShortcut() {
  const { locale, choose, canChangeLanguage } = useSiteCopy();
  if (!canChangeLanguage) return null;
  return (
    <button
      className="english-shortcut"
      type="button"
      lang={ukEnglish}
      aria-label="Switch to UK English"
      aria-pressed={locale === ukEnglish}
      data-active={locale === ukEnglish}
      onClick={() => choose(ukEnglish)}
    >{locale === ukEnglish ? "EN" : "English"}</button>
  );
}

export function useDocumentTranslator() {
  return useContext(Locale)?.translator;
}

export function OriginalEnglishCopy({ enabled, children }) {
  const current = useContext(Locale);
  if (!enabled) return children;
  return <Locale.Provider value={{ ...current, language: "en", locale: ukEnglish, translator: null }}>
    {children}
  </Locale.Provider>;
}
