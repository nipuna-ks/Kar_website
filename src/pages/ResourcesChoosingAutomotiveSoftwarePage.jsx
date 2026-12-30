import TypewriterHeading from "../components/TypewriterHeading.jsx";
import React from "react";
export default function ResourcesChoosingAutomotiveSoftwarePage() {
  return (
    <main {...{ id: "main" }}>
      <section {...{ className: "page-intro" }}>
        <div {...{ className: "wrap" }}>
          <span {...{ className: "eyebrow" }}>{"Buyer guide"}</span>
          <TypewriterHeading>{"How to choose software for your automotive business"}</TypewriterHeading>
          <p {...{ className: "intro" }}>
            {
              "Decide what you want to improve before comparing software features."
            }
          </p>
        </div>
      </section>
      <section {...{ className: "section " }}>
        <div {...{ className: "wrap" }}>
          <div {...{ className: "section-top" }}>
            <span {...{ className: "eyebrow" }}>{"01 / Evaluate"}</span>
            <TypewriterHeading as="h2">{"Define the requirement"}</TypewriterHeading>
          </div>
          <p {...{ className: "intro" }}>
            {
              "Describe business type, workload, users and the processes causing avoidable effort."
            }
          </p>
        </div>
      </section>
      <section {...{ className: "section " }}>
        <div {...{ className: "wrap" }}>
          <div {...{ className: "section-top" }}>
            <span {...{ className: "eyebrow" }}>{"02 / Evaluate"}</span>
            <TypewriterHeading as="h2">{"Review your workflow"}</TypewriterHeading>
          </div>
          <p {...{ className: "intro" }}>
            {
              "Check how the system handles information, actions, approvals and exceptions in a typical job."
            }
          </p>
        </div>
      </section>
      <section {...{ className: "section " }}>
        <div {...{ className: "wrap" }}>
          <div {...{ className: "section-top" }}>
            <span {...{ className: "eyebrow" }}>{"03 / Evaluate"}</span>
            <TypewriterHeading as="h2">{"Confirm the commercial fit"}</TypewriterHeading>
          </div>
          <p {...{ className: "intro" }}>
            {
              "Review total cost, onboarding, support, data arrangements, country-specific needs and exit options before committing."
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
