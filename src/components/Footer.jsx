import TypewriterHeading from "./TypewriterHeading.jsx";
import React from "react";
import BrandWordmark from "./BrandWordmark.jsx";
import CommunityLinks from "./CommunityLinks.jsx";
export default function Footer({ onCookieSettings }) {
  return (
    <footer>
      <div {...{ className: "wrap footer-grid conversion-footer" }}>
        <div {...{ className: "footer-brand" }}>
          <BrandWordmark className="footer-wordmark" />
          <p>{"Built around the vehicle."}</p>
          <CommunityLinks location="footer" />
        </div>
        <div>
          <TypewriterHeading as="h3">{"Platform"}</TypewriterHeading>
          <a {...{ href: "/network.html" }}>{"Automotive ecosystem"}</a>
          <a {...{ href: "/how-it-works.html" }}>{"How it works"}</a>
          <a {...{ href: "/solutions/" }}>{"Solutions"}</a>
          <a {...{ href: "/pricing/#plans" }}>{"Subscription Plans"}</a>
        </div>
        <div>
          <TypewriterHeading as="h3">{"Company"}</TypewriterHeading>
          <a {...{ href: "/resources/" }}>{"Resources"}</a>
          <a {...{ href: "/contact/" }}>{"Contact Us"}</a>
          <a {...{ href: "/privacy/" }}>
            {"Privacy Statement"}
          </a>
          <a {...{ href: "/terms/" }}>
            {"Terms and Conditions"}
          </a>
        </div>
      </div>
      <div {...{ className: "wrap footer-bottom" }}>
        <span>{"© 2026 KARSTATION. All rights reserved. Use of KARSTATION materials is subject to the Platform User Terms and Conditions and applicable law."}</span>
        <button className="cookie-settings" type="button" onClick={onCookieSettings}>Cookie settings</button>
      </div>
    </footer>
  );
}
