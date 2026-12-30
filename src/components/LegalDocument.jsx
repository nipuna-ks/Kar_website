import React, { useEffect, useState } from "react";
import { languageDirection } from "../site-locale.js";
import { OriginalEnglishCopy, useDocumentTranslator, useSiteCopy } from "./SiteLanguage.jsx";

export default function LegalDocument({ path, original, sinhala, before, after, children }) {
  const { language } = useSiteCopy();
  const translator = useDocumentTranslator();
  const [english, setEnglish] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [translation, setTranslation] = useState(null);

  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("documentLanguage") === "en") setEnglish(true);
  }, []);

  const bundled = language === "si" && sinhala;
  const automatic = !english && language !== "en" && !bundled;
  useEffect(() => {
    if (!automatic || !translator) return;
    const controller = new AbortController();
    const { signal } = controller;
    setTranslation({ language, status: "pending" });
    translator.translateDocument(original, signal).then(sections => {
      if (!signal.aborted) setTranslation({ language, status: sections ? "ready" : "unavailable", sections });
    }).catch(() => {
      if (!signal.aborted) setTranslation({ language, status: "unavailable" });
    });
    return () => controller.abort();
  }, [automatic, attempt, language, original, translator]);

  const current = translation?.language === language ? translation : null;
  const localSections = !english && (bundled || (automatic && current?.sections));
  const sections = localSections || original;
  const documentLanguage = localSections ? language : "en-GB";

  return (
    <div className="terms-text" onCopy={event => event.preventDefault()}
      onCut={event => event.preventDefault()} onDragStart={event => event.preventDefault()}>
      <p className="legal-version-notice" lang="en-GB">
        <OriginalEnglishCopy enabled>
          The <a className="text-link" href={`${path}?documentLanguage=en`} onClick={event => {
            if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
            event.preventDefault();
            setEnglish(true);
          }}>original English version</a> is the authoritative document.
        </OriginalEnglishCopy>
      </p>
      {english && language !== "en" && (
        <button className="button outline legal-view-translation" type="button" onClick={() => setEnglish(false)}>
          View local translation
        </button>
      )}
      {!english && language !== "en" && (
        <p className="fine" role="status">
          {localSections ? (
            bundled ? "Translation for reference." : "Browser-generated translation for reference."
          ) : current?.status === "unavailable" ? (
            "Local translation is unavailable. The original English document is shown."
          ) : "Preparing the local translation. The original English document is shown in the meantime."}
        </p>
      )}
      {automatic && current?.status === "unavailable" && typeof globalThis.Translator?.create === "function" && (
        <button className="button outline legal-view-translation" type="button" onClick={() => {
          void translator?.start(true);
          setAttempt(value => value + 1);
        }}>Enable local translation</button>
      )}
      <OriginalEnglishCopy enabled={!localSections}>
        <div lang={documentLanguage} dir={languageDirection(documentLanguage)}>
          <div className="legal-document">
            {before}
            {sections.map((text, index) => <div className="legal-document-section" key={index}>{text}</div>)}
            {after}
          </div>
          {children}
        </div>
      </OriginalEnglishCopy>
    </div>
  );
}
