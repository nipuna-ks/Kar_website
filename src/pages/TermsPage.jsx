import React, { useEffect } from "react";
import TermsDocument from "../components/TermsDocument.jsx";
import TypewriterHeading from "../components/TypewriterHeading.jsx";

export default function TermsPage() {
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("section") === "usage") {
      document.getElementById("usage-allowances")?.scrollIntoView({ block: "start" });
    }
  }, []);
  return (
    <main id="main">
      <section className="page-intro">
        <div className="wrap">
          <span className="eyebrow">KARSTATION</span>
          <TypewriterHeading>Terms and Conditions</TypewriterHeading>
          <p>This is KARSTATION’s general platform document. The applicable account version and any signed agreement take precedence as described in the document.</p>
        </div>
      </section>
      <section className="section">
        <div className="wrap">
          <TermsDocument />
          <p>For questions, <a href="/contact/">contact us</a>.</p>
        </div>
      </section>
    </main>
  );
}
