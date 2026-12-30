import React, { useContext, useEffect, useRef } from "react";
import { ukEnglish, useSiteCopy } from "./SiteLanguage.jsx";
import { VisitorCountry } from "../visitor-country.js";
import { legalDocumentUrl } from "../legal-translation.js";
import { countryLanguageAction } from "../site-locale.js";
import {
  choosePreferenceCookies,
  clearLegacyPreferences,
  preferenceCookiesAllowed,
} from "../preference-cookies.js";

const tabChoiceKey = "karstation-cookie-choice-v2";

function choiceRemembered() {
  if (preferenceCookiesAllowed()) return true;
  try {
    return sessionStorage.getItem(tabChoiceKey) === "chosen";
  } catch {
    return false;
  }
}

export default function PrivacyNotice({ route, settingsOpen, onCloseSettings, onReady }) {
  const country = useContext(VisitorCountry);
  const { choose, language, canChangeLanguage } = useSiteCopy();
  const switchToEnglish = language !== "en";
  const languageAction = switchToEnglish
    ? { text: "English Language", lang: ukEnglish, dir: "ltr" }
    : countryLanguageAction(country);
  const flagCountry = switchToEnglish ? "GB" : country || undefined;
  const dialog = useRef(null);
  const heading = useRef(null);
  const choiceMade = useRef(false);
  const legalPage = route === "/privacy/" || route === "/terms/";

  useEffect(() => {
    clearLegacyPreferences();
  }, []);

  useEffect(() => {
    function checkNotice() {
      const notice = dialog.current;
      if (!notice) return;

      const open = settingsOpen || (!legalPage && !choiceMade.current && !choiceRemembered());
      if (open && !notice.open) {
        notice.showModal();
        heading.current?.focus({ preventScroll: true });
      }
      if (!open && notice.open) notice.close();
      if (!settingsOpen) onReady(!open);
    }

    checkNotice();
    window.addEventListener("focus", checkNotice);
    window.addEventListener("pageshow", checkNotice);
    return () => {
      window.removeEventListener("focus", checkNotice);
      window.removeEventListener("pageshow", checkNotice);
    };
  }, [legalPage, onReady, settingsOpen]);

  function saveChoice(allowCookies) {
    choiceMade.current = true;
    choosePreferenceCookies(allowCookies);

    try {
      if (preferenceCookiesAllowed()) {
        sessionStorage.removeItem(tabChoiceKey);
      } else {
        sessionStorage.setItem(tabChoiceKey, "chosen");
      }
    } catch {
      // The choice remains effective for the current page when storage is unavailable.
    }

    dialog.current?.close();
    if (settingsOpen) onCloseSettings();
    onReady(true);
  }

  function cancelNotice(event) {
    event.preventDefault();
    if (settingsOpen) {
      dialog.current?.close();
      onCloseSettings();
    } else {
      saveChoice(false);
    }
  }

  return (
    <dialog
      className="connection-dialog privacy-notice"
      ref={dialog}
      aria-labelledby="privacy-notice-title"
      aria-describedby="privacy-notice-summary"
      onCancel={cancelNotice}
    >
      <h2 id="privacy-notice-title" ref={heading} tabIndex={-1}>Cookie settings</h2>
      <p id="privacy-notice-summary">
        Optional preference cookies remember your choice and theme. You can change your choice
        in Cookie settings at any time.
      </p>
      <p>
        See{" "}
        <a className="text-link" href={legalDocumentUrl("/privacy/", language)} target="_blank" rel="noopener noreferrer">Privacy Statement</a>
        {" "}and{" "}
        <a className="text-link" href={legalDocumentUrl("/terms/", language)} target="_blank" rel="noopener noreferrer">Terms and Conditions</a> for details.
      </p>
      {canChangeLanguage && <button
        className="button outline cookie-language-button"
        type="button"
        onClick={() => choose(switchToEnglish ? ukEnglish : "country")}
      >
        <span className="country-flag" data-country={flagCountry} aria-hidden="true">🌐</span>
        <span lang={languageAction.lang} dir={languageAction.dir}>{languageAction.text}</span>
      </button>}
      <div className="actions cookie-choices">
        <button type="button" className="button outline" onClick={() => saveChoice(false)}>
          Decline optional cookies
        </button>
        <button type="button" className="button outline" onClick={() => saveChoice(true)}>
          Allow optional cookies
        </button>
      </div>
    </dialog>
  );
}
