import React, { useEffect, useRef, useState } from "react";
import Header from "./components/Header.jsx";
import Footer from "./components/Footer.jsx";
import { SiteLanguage } from "./components/SiteLanguage.jsx";
import LoginRail from "./components/LoginRail.jsx";
import { pages } from "./route-components.jsx";
import PrivacyNotice from "./components/PrivacyNotice.jsx";
import SubscriptionConnectionNotice from "./components/SubscriptionConnectionNotice.jsx";
import { SubscriptionConnection, VisitorCountry, detectVisitorCountry } from "./visitor-country.js";

const compactAccount = "(width < 900px)";
const dualScreen = "(horizontal-viewport-segments: 2) and (min-width: 600px)";

function usesAccountToggle() {
  return window.matchMedia(compactAccount).matches && !window.matchMedia(dualScreen).matches;
}

const subscriptionRoutes = new Set(["/pricing/", "/account/signup/", "/start.html"]);

export function canonicalRoute(path) {
  if (pages[path]) return path;
  if (pages[path + "/"]) return path + "/";
  if (pages[path + ".html"]) return path + ".html";
  return "/404.html";
}
export default function App({ path }) {
  const route = canonicalRoute(path);
  const Page = pages[route];
  const inSubscriptionFlow = subscriptionRoutes.has(route);
  const [loginOpen, setLoginOpen] = useState(false);
  const loginCard = useRef(null);
  const loginToggle = useRef(null);
  const [country, setCountry] = useState("");
  const [privacyReady, setPrivacyReady] = useState(false);
  const [cookieSettingsOpen, setCookieSettingsOpen] = useState(false);
  const [connection, setConnection] = useState({ status: "unchecked" });

  useEffect(() => {
    setCountry(detectVisitorCountry());
    setConnection({
      status: document.querySelector('meta[name="karstation-subscription-status"]')?.content || "unchecked",
    });
  }, []);

  useEffect(() => {
    const protectedEvents = ["copy", "cut", "paste", "contextmenu", "dragstart"];
    function restrictCopy(event) {
      const target = event.target;
      if (target instanceof Element &&
          (target.isContentEditable || target.matches("input:read-write, textarea:read-write"))) return;
      event.preventDefault();
    }

    protectedEvents.forEach(type => document.addEventListener(type, restrictCopy, true));
    return () => protectedEvents.forEach(type => document.removeEventListener(type, restrictCopy, true));
  }, []);

  useEffect(() => {
    const queries = [window.matchMedia(compactAccount), window.matchMedia(dualScreen)];
    function resetDesktopToggle() {
      if (!usesAccountToggle()) setLoginOpen(false);
    }
    queries.forEach(query => query.addEventListener("change", resetDesktopToggle));
    return () => queries.forEach(query => query.removeEventListener("change", resetDesktopToggle));
  }, []);

  useEffect(() => {
    if (loginOpen && usesAccountToggle()) {
      loginCard.current?.scrollIntoView({ block: "start" });
      loginCard.current?.focus({ preventScroll: true });
    }
  }, [loginOpen]);

  function focusMainContent() {
    const main = document.getElementById("main");
    if (!main) return;

    main.tabIndex = -1;
    main.focus({ preventScroll: true });
  }

  function dismissMobileLogin(event) {
    if (event.defaultPrevented || event.key !== "Escape" || !loginOpen ||
        !loginCard.current?.contains(event.target) ||
        !usesAccountToggle()) return;

    event.preventDefault();
    setLoginOpen(false);
    loginToggle.current?.focus({ preventScroll: true });
  }

  return (
    <SiteLanguage country={country}>
    <VisitorCountry.Provider value={country}>
      <SubscriptionConnection.Provider value={connection}>
      <a className="skip" href="#main" onClick={focusMainContent}>
        Skip to content
      </a>
      <Header route={route} country={country} inSubscriptionFlow={inSubscriptionFlow} />
      {!inSubscriptionFlow && (
        <button
          className="button account-mobile-link"
          ref={loginToggle}
          type="button"
          aria-controls="account-login"
          aria-expanded={loginOpen}
          onClick={() => setLoginOpen((open) => !open)}
        >
          {loginOpen ? "Close sign-in" : "Sign in / Sign up"}
        </button>
      )}
      <div className={inSubscriptionFlow ? "body-split subscription-layout" : "body-split"} onKeyDown={dismissMobileLogin}>
        <div
          className="body-content"
          tabIndex={0}
          role="region"
          aria-label="Page content"
        >
          <Page privacyReady={privacyReady} />
          <Footer onCookieSettings={() => setCookieSettingsOpen(true)} />
        </div>
        {!inSubscriptionFlow && <LoginRail ref={loginCard} mobileOpen={loginOpen} />}
      </div>
      <PrivacyNotice
        route={route}
        onReady={setPrivacyReady}
        settingsOpen={cookieSettingsOpen}
        onCloseSettings={() => setCookieSettingsOpen(false)}
      />
      {privacyReady && <SubscriptionConnectionNotice status={connection.status} />}
      </SubscriptionConnection.Provider>
    </VisitorCountry.Provider>
    </SiteLanguage>
  );
}
