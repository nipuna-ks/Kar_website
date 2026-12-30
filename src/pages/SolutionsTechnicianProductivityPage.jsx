import TypewriterHeading from "../components/TypewriterHeading.jsx";
import React from "react";
export default function SolutionsTechnicianProductivityPage() {
  return (
    <main {...{ id: "main" }}>
      <section {...{ className: "page-intro" }}>
        <div {...{ className: "wrap" }}>
          <span {...{ className: "eyebrow" }}>
            {"Workshop productivity & technician coordination"}
          </span>
          <TypewriterHeading>
            {"Put skilled time"}
            <br />
            {"into productive work."}
          </TypewriterHeading>
          <p {...{ className: "intro" }}>
            {
              "Help workshop owners focus investment on technicians while reducing the administration required to coordinate their output."
            }
          </p>
        </div>
      </section>
      <section {...{ className: "section " }}>
        <div {...{ className: "wrap" }}>
          <div {...{ className: "section-top" }}>
            <span {...{ className: "eyebrow" }}>{"What changes"}</span>
            <TypewriterHeading as="h2">Reduce the administration around technician work</TypewriterHeading>
          </div>
          <div {...{ className: "grid " }}>
            <article {...{ className: "card" }}>
              <TypewriterHeading as="h3">{"Reduce operational friction"}</TypewriterHeading>
              <p>
                {
                  "Identify which paperwork and handovers interrupt technicians’ work."
                }
              </p>
            </article>
            <article {...{ className: "card" }}>
              <TypewriterHeading as="h3">{"Connect people and requirements"}</TypewriterHeading>
              <p>
                {
                  "Keep the vehicle, job and resource context together so the right work can progress."
                }
              </p>
            </article>
            <article {...{ className: "card" }}>
              <TypewriterHeading as="h3">{"Measure the result"}</TypewriterHeading>
              <p>
                {
                  "Assess productive time, completed work and administrative effort against your own baseline rather than relying on a universal performance promise."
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
            <TypewriterHeading as="h2">{"Follow technician work from planning to review"}</TypewriterHeading>
          </div>
          <div {...{ className: "steps" }}>
            <article>
              <span>{"01"}</span>
              <TypewriterHeading as="h3">{"Prepare"}</TypewriterHeading>
              <p>{"Establish the work and resource requirement."}</p>
            </article>
            <article>
              <span>{"02"}</span>
              <TypewriterHeading as="h3">{"Execute"}</TypewriterHeading>
              <p>{"Keep the operational process moving."}</p>
            </article>
            <article>
              <span>{"03"}</span>
              <TypewriterHeading as="h3">{"Review"}</TypewriterHeading>
              <p>{"Assess capacity, turnaround and commercial results."}</p>
            </article>
          </div>
        </div>
      </section>
    </main>
  );
}
