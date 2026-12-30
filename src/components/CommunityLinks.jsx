import React from "react";
import { useSiteCopy } from "./SiteLanguage.jsx";
import appStoreLinks from "../../app-store-links.json";

const googlePlaySearch = "https://play.google.com/store/search?q=KARSTATION&c=apps";

const socialLinks = [
  {
    name: "Facebook",
    href: "https://www.facebook.com/karstation",
    path: "M14 21v-8h3l.5-3H14V8c0-.9.4-1.5 1.7-1.5h1.9V3.8a15 15 0 0 0-2.7-.3C12.1 3.5 10 5.2 10 8.2V10H7v3h3v8Z",
  },
  {
    name: "LinkedIn",
    href: "https://www.linkedin.com/company/karstation/",
    path: "M5 8.7a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM3.4 10h3.2v10H3.4ZM9 10h3v1.4c.6-1 1.6-1.6 3.2-1.6 3.2 0 4 2.1 4 4.8V20H16v-4.8c0-1.3-.2-2.6-1.8-2.6-1.6 0-2.1 1.2-2.1 2.5V20H9Z",
  },
];

export default function CommunityLinks({ location }) {
  const { copy } = useSiteCopy();
  return (
    <nav className={`community-links community-links--${location}`} aria-label="KARSTATION app and social links">
      <a className="community-store-badge" href={appStoreLinks.googlePlay || googlePlaySearch}>
        <img
          src="/assets/google-play-badge.png"
          width="640"
          height="360"
          alt={appStoreLinks.googlePlay ? "Get KARSTATION on Google Play" : "Search for KARSTATION on Google Play"}
          loading="lazy"
        />
      </a>
      <div className="community-socials">
        {socialLinks.map(({ name, href, path }) => (
          <a className="community-social" key={name} href={href} aria-label={copy("KARSTATION on {network}", { network: name })} title={name}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false">
              <path d={path} />
            </svg>
          </a>
        ))}
      </div>
    </nav>
  );
}
