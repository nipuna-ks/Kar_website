import TypewriterHeading from "../components/TypewriterHeading.jsx";
import React from "react";
export default function ResourcesInventoryToCashPage() {
  return (
    <main {...{ id: "main" }}>
      <section {...{ className: "page-intro" }}>
        <div {...{ className: "wrap" }}>
          <span {...{ className: "eyebrow" }}>{"Buyer guide"}</span>
          <TypewriterHeading>{"What stock-to-cash management means for automotive parts"}</TypewriterHeading>
          <p {...{ className: "intro" }}>
            {
              "Track how sales and billable jobs recover the cost of parts."
            }
          </p>
        </div>
      </section>
      <section {...{ className: "section " }}>
        <div {...{ className: "wrap" }}>
          <div {...{ className: "section-top" }}>
            <span {...{ className: "eyebrow" }}>{"01 / Evaluate"}</span>
            <TypewriterHeading as="h2">{"Keep the item accountable"}</TypewriterHeading>
          </div>
          <p {...{ className: "intro" }}>
            {
              "Trace purchase, receipt, location and movement within the organisation."
            }
          </p>
        </div>
      </section>
      <section {...{ className: "section " }}>
        <div {...{ className: "wrap" }}>
          <div {...{ className: "section-top" }}>
            <span {...{ className: "eyebrow" }}>{"02 / Evaluate"}</span>
            <TypewriterHeading as="h2">{"Connect it to revenue"}</TypewriterHeading>
          </div>
          <p {...{ className: "intro" }}>
            {
              "Follow allocation, sale or job use through to the invoice and payment outcome."
            }
          </p>
        </div>
      </section>
      <section {...{ className: "section " }}>
        <div {...{ className: "wrap" }}>
          <div {...{ className: "section-top" }}>
            <span {...{ className: "eyebrow" }}>{"03 / Evaluate"}</span>
            <TypewriterHeading as="h2">{"Measure the exceptions"}</TypewriterHeading>
          </div>
          <p {...{ className: "intro" }}>
            {
              "Look for ageing stock, unbilled use and delays in collection. Visibility helps you act on stock issues. Demand and sales still vary by item."
            }
          </p>
        </div>
      </section>
      <div {...{ className: "wrap article-meta" }}>
        {"KARSTATION buyer guide · 21 October 2026 · General buying guidance"}
      </div>
    </main>
  );
}
