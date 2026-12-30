import TypewriterHeading from "../components/TypewriterHeading.jsx";
import React from "react";
export default function ResourcesPage() {
  return (
    <main {...{ id: "main" }}>
      <section {...{ className: "page-intro" }}>
        <div {...{ className: "wrap" }}>
          <span {...{ className: "eyebrow" }}>{"Resources"}</span>
          <TypewriterHeading>
            {"Choose the outcome."}
            <br />
            {"Then choose the software."}
          </TypewriterHeading>
          <p {...{ className: "intro" }}>
            {
              "Useful questions for owners evaluating garage software, dealership systems, spare parts management and connected automotive operations."
            }
          </p>
        </div>
      </section>
      <section {...{ className: "section " }}>
        <div {...{ className: "wrap" }}>
          <div {...{ className: "section-top" }}>
            <span {...{ className: "eyebrow" }}>{"Buyer guides"}</span>
            <TypewriterHeading as="h2">{"Clarity before commitment."}</TypewriterHeading>
          </div>
          <div {...{ className: "grid " }}>
            <article {...{ className: "card" }}>
              <TypewriterHeading as="h3">{"Automation versus digitisation in a workshop"}</TypewriterHeading>
              <a
                {...{
                  className: "text-link",
                  href: "/resources/automation-versus-digitisation/",
                }}
              >
                Read about workshop automation
              </a>
            </article>
            <article {...{ className: "card" }}>
              <TypewriterHeading as="h3">
                {"What stock-to-cash management means for automotive parts"}
              </TypewriterHeading>
              <a
                {...{
                  className: "text-link",
                  href: "/resources/inventory-to-cash/",
                }}
              >
                Read the stock-to-cash guide
              </a>
            </article>
            <article {...{ className: "card" }}>
              <TypewriterHeading as="h3">{"How to choose software for your automotive business"}</TypewriterHeading>
              <a
                {...{
                  className: "text-link",
                  href: "/resources/choosing-automotive-software/",
                }}
              >
                Read the software selection guide
              </a>
            </article>
          </div>
        </div>
      </section>
    </main>
  );
}
