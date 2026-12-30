import TypewriterHeading from "../components/TypewriterHeading.jsx";
import React from "react";
export default function SolutionsCustomerManagementPage() {
  return (
    <main {...{ id: "main" }}>
      <section {...{ className: "page-intro" }}>
        <div {...{ className: "wrap" }}>
          <span {...{ className: "eyebrow" }}>
            {"Automotive CRM & customer management software"}
          </span>
          <TypewriterHeading>
            {"Keep the relationship"}
            <br />
            {"moving after the first visit."}
          </TypewriterHeading>
          <p {...{ className: "intro" }}>
            {
              "Built-in automation for sales and customer follow-up supports repeat business, quicker service and stronger retention."
            }
          </p>
        </div>
      </section>
      <section {...{ className: "section " }}>
        <div {...{ className: "wrap" }}>
          <div {...{ className: "section-top" }}>
            <span {...{ className: "eyebrow" }}>{"What changes"}</span>
            <TypewriterHeading as="h2">Manage follow-up after each visit</TypewriterHeading>
          </div>
          <div {...{ className: "grid " }}>
            <article {...{ className: "card" }}>
              <TypewriterHeading as="h3">{"Keep customer context connected"}</TypewriterHeading>
              <p>
                {
                  "Keep customer details, vehicle records and workshop jobs together."
                }
              </p>
            </article>
            <article {...{ className: "card" }}>
              <TypewriterHeading as="h3">{"Reduce manual follow-up"}</TypewriterHeading>
              <p>
                {
                  "Use automated sales and retention processes to reduce the effort surrounding repeat business."
                }
              </p>
            </article>
            <article {...{ className: "card" }}>
              <TypewriterHeading as="h3">{"Connect service with growth"}</TypewriterHeading>
              <p>
                {
                  "Treat the customer experience and the next commercial opportunity as part of a continuing relationship."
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
            <TypewriterHeading as="h2">{"Follow the customer journey from enquiry to return visit"}</TypewriterHeading>
          </div>
          <div {...{ className: "steps" }}>
            <article>
              <span>{"01"}</span>
              <TypewriterHeading as="h3">{"Enquiry"}</TypewriterHeading>
              <p>{"Understand the customer’s requirement."}</p>
            </article>
            <article>
              <span>{"02"}</span>
              <TypewriterHeading as="h3">{"Service"}</TypewriterHeading>
              <p>{"Deliver the work with the relevant context."}</p>
            </article>
            <article>
              <span>{"03"}</span>
              <TypewriterHeading as="h3">{"Return"}</TypewriterHeading>
              <p>{"Support the next conversation and repeat business."}</p>
            </article>
          </div>
        </div>
      </section>
    </main>
  );
}
