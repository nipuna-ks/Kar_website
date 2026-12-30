import TypewriterHeading from "../components/TypewriterHeading.jsx";
import React from "react";
export default function SolutionsDealershipManagementPage() {
  return (
    <main {...{ id: "main" }}>
      <section {...{ className: "page-intro" }}>
        <div {...{ className: "wrap" }}>
          <span {...{ className: "eyebrow" }}>
            {"Automotive dealership management software"}
          </span>
          <TypewriterHeading>
            {"Coordinate the business"}
            <br />
            {"around every vehicle."}
          </TypewriterHeading>
          <p {...{ className: "intro" }}>
            {
              "Connect service operations, parts, customer relationships and commercial control across your dealership."
            }
          </p>
        </div>
      </section>
      <section {...{ className: "section " }}>
        <div {...{ className: "wrap" }}>
          <div {...{ className: "section-top" }}>
            <span {...{ className: "eyebrow" }}>{"What changes"}</span>
            <TypewriterHeading as="h2">Keep departments working from the same record</TypewriterHeading>
          </div>
          <div {...{ className: "grid " }}>
            <article {...{ className: "card" }}>
              <TypewriterHeading as="h3">{"Connect departments"}</TypewriterHeading>
              <p>
                {
                  "Check how service advisers, technicians and parts teams hand work over to one another."
                }
              </p>
            </article>
            <article {...{ className: "card" }}>
              <TypewriterHeading as="h3">{"Control support overhead"}</TypewriterHeading>
              <p>
                {
                  "Build an operating model that can handle more productive work without duplicating every administrative role."
                }
              </p>
            </article>
            <article {...{ className: "card" }}>
              <TypewriterHeading as="h3">{"Choose the right scope"}</TypewriterHeading>
              <p>
                {
                  "Vehicle retail, finance, manufacturer connections and country-specific functions must be confirmed for your deployment."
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
            <TypewriterHeading as="h2">{"Connect dealership work across departments"}</TypewriterHeading>
          </div>
          <div {...{ className: "steps" }}>
            <article>
              <span>{"01"}</span>
              <TypewriterHeading as="h3">{"Vehicle"}</TypewriterHeading>
              <p>{"Establish the requirement and operating context."}</p>
            </article>
            <article>
              <span>{"02"}</span>
              <TypewriterHeading as="h3">{"Operations"}</TypewriterHeading>
              <p>{"Coordinate people, work and stock."}</p>
            </article>
            <article>
              <span>{"03"}</span>
              <TypewriterHeading as="h3">{"Commercial control"}</TypewriterHeading>
              <p>{"Connect activity with the business outcome."}</p>
            </article>
          </div>
        </div>
      </section>
    </main>
  );
}
