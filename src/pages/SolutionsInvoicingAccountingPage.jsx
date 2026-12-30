import TypewriterHeading from "../components/TypewriterHeading.jsx";
import React from "react";
export default function SolutionsInvoicingAccountingPage() {
  return (
    <main {...{ id: "main" }}>
      <section {...{ className: "page-intro" }}>
        <div {...{ className: "wrap" }}>
          <span {...{ className: "eyebrow" }}>
            {"Garage invoicing & automotive financial workflows"}
          </span>
          <TypewriterHeading>
            {"Follow the work."}
            <br />
            {"Protect the earnings."}
          </TypewriterHeading>
          <p {...{ className: "intro" }}>
            {
              "Connect operational activity with its commercial record. Buyers should be able to distinguish billing and financial workflows from a full accounting package."
            }
          </p>
        </div>
      </section>
      <section {...{ className: "section " }}>
        <div {...{ className: "wrap" }}>
          <div {...{ className: "section-top" }}>
            <span {...{ className: "eyebrow" }}>{"What changes"}</span>
            <TypewriterHeading as="h2">Keep completed work visible through payment</TypewriterHeading>
          </div>
          <div {...{ className: "grid " }}>
            <article {...{ className: "card" }}>
              <TypewriterHeading as="h3">{"Keep the source work connected"}</TypewriterHeading>
              <p>
                {
                  "Reduce duplicate data entry between the job card and invoice."
                }
              </p>
            </article>
            <article {...{ className: "card" }}>
              <TypewriterHeading as="h3">{"Make profit leakage visible"}</TypewriterHeading>
              <p>
                {
                  "Examine where work, parts or follow-ups become disconnected from charging and collection."
                }
              </p>
            </article>
            <article {...{ className: "card" }}>
              <TypewriterHeading as="h3">{"Confirm accounting requirements"}</TypewriterHeading>
              <p>
                {
                  "Confirm which accounting functions your deployment supports, including the general ledger, bank reconciliation, statutory reports, tax handling and external accounting integrations."
                }
              </p>
            </article>
          </div>
        </div>
      </section>
      <section {...{ className: "section soft" }}>
        <div {...{ className: "wrap" }}>
          <div {...{ className: "section-top" }}>
            <span {...{ className: "eyebrow" }}>{"How to evaluate it"}</span>
            <TypewriterHeading as="h2">{"Follow a workshop job from billing to collection"}</TypewriterHeading>
          </div>
          <div {...{ className: "steps" }}>
            <article>
              <span>{"01"}</span>
              <TypewriterHeading as="h3">{"Activity"}</TypewriterHeading>
              <p>{"Identify the actual job, parts or service."}</p>
            </article>
            <article>
              <span>{"02"}</span>
              <TypewriterHeading as="h3">{"Billing"}</TypewriterHeading>
              <p>{"Carry the relevant commercial information forward."}</p>
            </article>
            <article>
              <span>{"03"}</span>
              <TypewriterHeading as="h3">{"Collection"}</TypewriterHeading>
              <p>{"Keep the payment outcome in view."}</p>
            </article>
          </div>
          <div className="actions">
            <a className="button outline" href="/features/#icounter-example">View the sample profit and loss statement</a>
          </div>
        </div>
      </section>
    </main>
  );
}
