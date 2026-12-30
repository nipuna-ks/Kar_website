import TypewriterHeading from "../components/TypewriterHeading.jsx";
import React from "react";
export default function FuturePage() {
  return (
    <main {...{ id: "main" }}>
      <section {...{ className: "page-intro" }}>
        <div {...{ className: "wrap" }}>
          <span {...{ className: "eyebrow" }}>{"Our direction"}</span>
          <TypewriterHeading>
            {"Every vehicle."}
            <br />
            {"A more intelligent lifecycle."}
          </TypewriterHeading>
          <p {...{ className: "intro" }}>
            {
              "KARSTATION’s mission is to enable every vehicle to intelligently manage and optimise its lifecycle within a connected global ecosystem."
            }
          </p>
        </div>
      </section>
      <section {...{ className: "section " }}>
        <div {...{ className: "wrap" }}>
          <div {...{ className: "section-top" }}>
            <span {...{ className: "eyebrow" }}>{"From the work today"}</span>
            <TypewriterHeading as="h2">{"Use vehicle history to plan future work"}</TypewriterHeading>
          </div>
          <p {...{ className: "intro" }}>
            {
              "Our current focus is workshop productivity, stock traceability and customer service. Vehicle and job histories support the longer-term vision."
            }
          </p>
          <p>
            {
              "Contact KARSTATION to confirm which capabilities are available for your business."
            }
          </p>
        </div>
      </section>
    </main>
  );
}
