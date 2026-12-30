import React from "react";
import TypewriterHeading from "../components/TypewriterHeading.jsx";
import original from "../data/privacy-document.json";
import translated from "../data/privacy-document.si.json";
import LegalDocument from "../components/LegalDocument.jsx";

export default function PrivacyPage() {
  return (
    <main id="main">
      <section className="page-intro">
        <div className="wrap">
          <span className="eyebrow">KARSTATION</span>
          <TypewriterHeading>Privacy Statement</TypewriterHeading>
          <p>This is KARSTATION’s general platform document. The applicable account version and any signed agreement take precedence as described in the document.</p>
        </div>
      </section>
      <section className="section">
        <div className="wrap">
          <LegalDocument path="/privacy/" original={original} sinhala={translated} before={<>
            <p>
              This marketing website sets optional preference cookies only when you allow them.
              The choice cookie lasts up to 400 days from your last explicit opt-in.
              A theme cookie remembers your selected theme until the next scheduled switch.
              If you decline, the site uses browser session storage to remember that you made a choice in this tab.
              Session storage also briefly supports mobile menu navigation.
              Use Cookie settings in the footer to change your choice.
            </p>
            <p>
              This website does not use advertising trackers. Hosting providers may use security cookies
              and process technical access logs. Enquiries open your email application and are not stored by this website.
            </p>
            </>} after={<p>For privacy questions or requests, <a href="/contact/?type=support">contact customer service</a>.</p>} />
        </div>
      </section>
    </main>
  );
}
