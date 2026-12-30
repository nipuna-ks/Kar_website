import React, { useEffect, useRef, useState } from "react";
import BrandWordmark from "./BrandWordmark.jsx";
import { EnglishShortcut, useLocalizedMessage, useSiteCopy } from "./SiteLanguage.jsx";
import { useSiteTheme } from "../site-theme.js";
import { countryLanguageAction } from "../site-locale.js";
const pendingMenuKey = "karstation-mobile-menu-selection";
const links = [
 ["Home","/","m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1Z"],
 ["Business types","/network.html","M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12h18M10 12v2h4v-2M5 7h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2Z","Businesses"],
 ["How it works","/how-it-works.html","M11 6h10M11 12h10M11 18h10M3 5l2-1v5M3 9h4M3 14a2 2 0 0 1 4 0c0 1.2-1 2-4 5h4","Workflow"],
 ["Workshop benefits","/value.html","M3 3v18h18M6 15l5-5 4 3 6-6M16 7h5v5","Benefits"],
 ["Features","/features/","M3 3h7v7H3Zm11 0h7v7h-7ZM3 14h7v7H3Zm11 0h7v7h-7Z"],
 ["Subscription Plans","/pricing/","M20 13.5 12 21.5 2.5 12V3H12l8 8a1.8 1.8 0 0 1 0 2.5ZM7 7h.01","Plans"],
 ["Contact Us","/contact/","M4 5h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Zm-2 3 10 6 10-6","Contact"],
];
function Icon({ path, outline = false }) {
 return (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"
   strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
   {outline && <path className="rail-icon-outline" d={path} />}
   <path d={path} />
  </svg>
 );
}
function HeaderMenuLink({ label, compactLabel = label, href, current }) {
 const copy = useLocalizedMessage(label);
 const compact = useLocalizedMessage(compactLabel);
 return <a href={href} title={copy.text} lang={copy.lang} aria-current={current}>
  <span className="nav-label-full" dir={copy.dir}>{copy.text}</span>
  <span className="nav-label-compact" lang={compact.lang} dir={compact.dir}>{compact.text}</span>
 </a>;
}

function MobileMenuLink({ label, href, path, current, onClick }) {
 const copy = useLocalizedMessage(label);
 return <a href={href} aria-label={copy.text} lang={copy.lang} aria-current={current} onClick={onClick}>
  <Icon outline path={path} />
  <span dir={copy.dir}>{copy.text}</span>
 </a>;
}

function CountryBadge({ country }) {
 const { choose, canChangeLanguage } = useSiteCopy();
 if (!canChangeLanguage) return null;
 const action = countryLanguageAction(country);
 return (
  <button
    type="button"
    className="country-badge"
    lang={action.lang}
    aria-label={action.text}
    title={action.text}
    onClick={() => choose("country")}
  >
   <span className="country-flag" data-country={country || undefined} aria-hidden="true">🌐</span>
  </button>
 );
}

export default function Header({ route, country, inSubscriptionFlow }) {
 const { theme, toggle } = useSiteTheme();
 const rail = useRef(null);
 const trigger = useRef(null);
 const [open, setOpen] = useState(false);
 const [showSelection, setShowSelection] = useState(false);

 useEffect(() => {
  let selected;
  try {
   selected = sessionStorage.getItem(pendingMenuKey);
   sessionStorage.removeItem(pendingMenuKey);
  } catch {
   return;
  }
  if (selected !== route || !window.matchMedia("(width < 600px)").matches) return;
  setShowSelection(true);
  const timer = window.setTimeout(() => setShowSelection(false), 1500);
  return () => window.clearTimeout(timer);
 }, [route]);

 function selectMenuItem(event, href) {
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  try {
   sessionStorage.setItem(pendingMenuKey, href);
  } catch {
   // The link still navigates when storage is unavailable.
  }
  setOpen(false);
 }

 useEffect(() => {
  const wide = window.matchMedia("(min-width: 600px)");
  function dismissOnResize(event) {
   if (!event.matches) return;
   setOpen(false);
   setShowSelection(false);
  }

  wide.addEventListener("change", dismissOnResize);
  return () => wide.removeEventListener("change", dismissOnResize);
 }, []);

 useEffect(() => {
  if (!open) return;
  function dismissOutside(event) {
   if (!rail.current?.contains(event.target)) setOpen(false);
  }
  function dismissOnEscape(event) {
   if (event.defaultPrevented || event.key !== "Escape" || !rail.current?.contains(event.target)) return;
   setOpen(false);
   trigger.current?.focus();
  }
  document.addEventListener("pointerdown", dismissOutside);
  document.addEventListener("keydown", dismissOnEscape);
  return () => {
   document.removeEventListener("pointerdown", dismissOutside);
   document.removeEventListener("keydown", dismissOnEscape);
  };
 }, [open]);

 function currentLink(href) {
  if (route === href) return "page";
  if (inSubscriptionFlow && href === "/pricing/") return "location";
  return undefined;
 }

 return <>
 <div ref={rail} className="mobile-rail" data-expanded={open} data-show-selection={showSelection}
  onBlur={(event) => {
   if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setOpen(false);
  }}>
  <button ref={trigger} className="mobile-rail-toggle" type="button" aria-label={open ? "Collapse menu" : "Expand menu"} aria-expanded={open} aria-controls="mobile-navigation" onClick={() => { setOpen(!open); setShowSelection(false); }}>
   <Icon outline path={open ? "m6 6 12 12M18 6 6 18" : "M3 6h18M3 12h18M3 18h18"} />
   <span>Menu</span>
  </button>
  <nav id="mobile-navigation" aria-label="Mobile navigation">
   {links.map(([label, href, path]) => (
    <MobileMenuLink key={href} label={label} href={href} path={path} current={currentLink(href)}
     onClick={(event) => selectMenuItem(event, href)} />
   ))}
  </nav>
 </div>
 <header>
 <svg className="header-wordmark-filter" width="0" height="0" aria-hidden="true" focusable="false">
  <defs>
   <filter id="header-wordmark-outline">
    <feMorphology in="SourceAlpha" operator="dilate" radius="0.1" result="expandedAlpha" />
    <feFlood floodColor="#fff" result="white" />
    <feComposite in="white" in2="expandedAlpha" operator="in" result="outline" />
    <feMerge>
     <feMergeNode in="outline" />
     <feMergeNode in="SourceGraphic" />
    </feMerge>
   </filter>
  </defs>
 </svg>
 <div className="wrap nav">
 <a className="brand" href="/" aria-label="KARSTATION home"><BrandWordmark decorative/></a>
 <nav id="navigation" aria-label="Main navigation">
  {links.map(([label, href, , compactLabel]) => (
   <HeaderMenuLink key={href} label={label} compactLabel={compactLabel} href={href} current={currentLink(href)} />
  ))}
 </nav>
 <div className="header-controls">
  <button type="button" className="theme-toggle" aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"} onClick={toggle}>
   <Icon path={theme === "dark"
    ? "M12 2v2m0 16v2M2 12h2m16 0h2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4m0-14.2-1.4 1.4M6.3 17.7l-1.4 1.4M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0Z"
    : "M20.9 13.3A9 9 0 0 1 10.7 3.1 9 9 0 1 0 20.9 13.3Z"} />
  </button>
  <CountryBadge country={country} />
  <EnglishShortcut />
 </div>
 </div></header>
 </>;
}
