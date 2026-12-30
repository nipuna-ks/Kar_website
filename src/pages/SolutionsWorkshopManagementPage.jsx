import TypewriterHeading from "../components/TypewriterHeading.jsx";
import React from "react";
export default function SolutionsWorkshopManagementPage() {
  return (
    <main {...{ id: "main" }}>
      <section {...{ className: "page-intro" }}>
        <div {...{ className: "wrap" }}>
          <span {...{ className: "eyebrow" }}>
            {"Garage & workshop management software"}
          </span>
          <TypewriterHeading>
            {"Make the work flow."}
            <br />
            {"Keep your people productive."}
          </TypewriterHeading>
          <p {...{ className: "intro" }}>
            {
              "Connect the vehicle, customer, job, technician and commercial process. KARSTATION focuses on moving work forward with less repetitive administration."
            }
          </p>
        </div>
      </section>
      <section {...{ className: "section " }}>
        <div {...{ className: "wrap" }}>
          <div {...{ className: "section-top" }}>
            <span {...{ className: "eyebrow" }}>{"What changes"}</span>
            <TypewriterHeading as="h2">Coordinate each job around the vehicle</TypewriterHeading>
          </div>
          <div {...{ className: "grid " }}>
            <article {...{ className: "card" }}>
              <TypewriterHeading as="h3">{"Coordinate the job"}</TypewriterHeading>
              <p>
                {
                  "Record what the vehicle needs, what the customer approved and who will do the work."
                }
              </p>
            </article>
            <article {...{ className: "card" }}>
              <TypewriterHeading as="h3">{"Support productive technicians"}</TypewriterHeading>
              <p>
                {
                  "Reduce the coordination and repeated information handling surrounding revenue-generating work."
                }
              </p>
            </article>
            <article {...{ className: "card" }}>
              <TypewriterHeading as="h3">{"Protect the commercial outcome"}</TypewriterHeading>
              <p>
                {
                  "Keep parts, work and the transaction connected so completed activity does not disappear between departments."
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
            <TypewriterHeading as="h2">{"Follow a workshop job from intake to invoicing"}</TypewriterHeading>
          </div>
          <div {...{ className: "steps" }}>
            <article>
              <span>{"01"}</span>
              <TypewriterHeading as="h3">{"Intake"}</TypewriterHeading>
              <p>{"Understand the vehicle and requirement."}</p>
            </article>
            <article>
              <span>{"02"}</span>
              <TypewriterHeading as="h3">{"Work"}</TypewriterHeading>
              <p>{"Coordinate the agreed job and resources."}</p>
            </article>
            <article>
              <span>{"03"}</span>
              <TypewriterHeading as="h3">{"Transaction"}</TypewriterHeading>
              <p>{"Carry the work through to its commercial outcome."}</p>
            </article>
          </div>
        </div>
      </section>
    </main>
  );
}
