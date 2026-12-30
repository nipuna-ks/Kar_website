import TypewriterHeading from "../components/TypewriterHeading.jsx";
import React from "react";
export default function SolutionsInventoryManagementPage() {
  return (
    <main {...{ id: "main" }}>
      <section {...{ className: "page-intro" }}>
        <div {...{ className: "wrap" }}>
          <span {...{ className: "eyebrow" }}>
            {"Automotive inventory & spare parts management software"}
          </span>
          <TypewriterHeading>
            {"From stock on the shelf"}
            <br />
            {"to cash in the business."}
          </TypewriterHeading>
          <p {...{ className: "intro" }}>
            {
              "Make stock visible, accountable and commercially useful. Automated inventory management connects the investment in parts with the work and sales that recover it."
            }
          </p>
        </div>
      </section>
      <section {...{ className: "section " }}>
        <div {...{ className: "wrap" }}>
          <div {...{ className: "section-top" }}>
            <span {...{ className: "eyebrow" }}>{"What changes"}</span>
            <TypewriterHeading as="h2">Account for parts at every handover</TypewriterHeading>
          </div>
          <div {...{ className: "grid " }}>
            <article {...{ className: "card" }}>
              <TypewriterHeading as="h3">{"Clear visibility"}</TypewriterHeading>
              <p>
                {
                  "See which parts are in stock and where they are stored."
                }
              </p>
            </article>
            <article {...{ className: "card" }}>
              <TypewriterHeading as="h3">{"Transparent accountability"}</TypewriterHeading>
              <p>
                {
                  "Trace stock movements and see where parts were used."
                }
              </p>
            </article>
            <article {...{ className: "card" }}>
              <TypewriterHeading as="h3">{"Stock-to-cash focus"}</TypewriterHeading>
              <p>
                {
                  "Connect stock to allocation, sale or job use, invoicing and payment instead of treating an outgoing quantity as the end of the story."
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
            <TypewriterHeading as="h2">{"Follow a part from purchase to payment"}</TypewriterHeading>
          </div>
          <div {...{ className: "steps" }}>
            <article>
              <span>{"01"}</span>
              <TypewriterHeading as="h3">{"Purchase & receive"}</TypewriterHeading>
              <p>{"Establish the investment and incoming stock."}</p>
            </article>
            <article>
              <span>{"02"}</span>
              <TypewriterHeading as="h3">{"Allocate & use"}</TypewriterHeading>
              <p>{"Connect the item to an operational requirement."}</p>
            </article>
            <article>
              <span>{"03"}</span>
              <TypewriterHeading as="h3">{"Invoice & collect"}</TypewriterHeading>
              <p>
                {"Follow its contribution to a revenue-generating transaction."}
              </p>
            </article>
          </div>
        </div>
      </section>
    </main>
  );
}
