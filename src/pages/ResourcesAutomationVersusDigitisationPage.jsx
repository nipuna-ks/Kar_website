import TypewriterHeading from "../components/TypewriterHeading.jsx";
import React from "react";
export default function ResourcesAutomationVersusDigitisationPage() {
  return (
    <main {...{ id: "main" }}>
      <section {...{ className: "page-intro" }}>
        <div {...{ className: "wrap" }}>
          <span {...{ className: "eyebrow" }}>{"Buyer guide"}</span>
          <TypewriterHeading>{"Automation versus digitisation in a workshop"}</TypewriterHeading>
          <p {...{ className: "intro" }}>
            {
              "Digital records help. Check how much manual work is still needed to pass information between teams."
            }
          </p>
        </div>
      </section>
      <section {...{ className: "section " }}>
        <div {...{ className: "wrap" }}>
          <div {...{ className: "section-top" }}>
            <span {...{ className: "eyebrow" }}>{"01 / Evaluate"}</span>
            <TypewriterHeading as="h2">{"Map the repeated effort"}</TypewriterHeading>
          </div>
          <p {...{ className: "intro" }}>
            {
              "List every time someone re-enters data, asks for a status update or moves information from one department to another."
            }
          </p>
        </div>
      </section>
      <section {...{ className: "section " }}>
        <div {...{ className: "wrap" }}>
          <div {...{ className: "section-top" }}>
            <span {...{ className: "eyebrow" }}>{"02 / Evaluate"}</span>
            <TypewriterHeading as="h2">{"Follow the handoff"}</TypewriterHeading>
          </div>
          <p {...{ className: "intro" }}>
            {
              "Ask what triggers the next action, which information follows it and which decisions still require human approval."
            }
          </p>
        </div>
      </section>
      <section {...{ className: "section " }}>
        <div {...{ className: "wrap" }}>
          <div {...{ className: "section-top" }}>
            <span {...{ className: "eyebrow" }}>{"03 / Evaluate"}</span>
            <TypewriterHeading as="h2">{"Compare the outcome"}</TypewriterHeading>
          </div>
          <p {...{ className: "intro" }}>
            {
              "Use the same workload and service standard to compare support time, productive capacity and the commercial result."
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
