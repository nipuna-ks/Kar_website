import TypewriterHeading from "../components/TypewriterHeading.jsx";
import React from "react";
export default function SolutionsPage() {
  return (
    <main {...{ id: "main" }}>
      <section {...{ className: "page-intro" }}>
        <div {...{ className: "wrap" }}>
          <span {...{ className: "eyebrow" }}>{"Solutions"}</span>
          <TypewriterHeading>
            {"One platform."}
            <br />
            {"Several ways to create value."}
          </TypewriterHeading>
          <p {...{ className: "intro" }}>
            {
              "Start with the operational problem you want to solve. Explore how each area contributes to productive capacity, investment recovery and customer growth."
            }
          </p>
        </div>
      </section>
      <section {...{ className: "section " }}>
        <div {...{ className: "wrap" }}>
          <div {...{ className: "section-top" }}>
            <span {...{ className: "eyebrow" }}>{"Choose a solution"}</span>
            <TypewriterHeading as="h2">{"Find the right tools for your business."}</TypewriterHeading>
          </div>
          <div {...{ className: "grid " }}>
            <article {...{ className: "card" }}>
              <TypewriterHeading as="h3">{"Workshop management"}</TypewriterHeading>
              <a
                {...{
                  className: "text-link",
                  href: "/solutions/workshop-management/",
                }}
              >
                Explore workshop management
              </a>
            </article>
            <article {...{ className: "card" }}>
              <TypewriterHeading as="h3">{"Inventory & spare parts"}</TypewriterHeading>
              <a
                {...{
                  className: "text-link",
                  href: "/solutions/inventory-management/",
                }}
              >
                Explore inventory management
              </a>
            </article>
            <article {...{ className: "card" }}>
              <TypewriterHeading as="h3">{"Customer and sales automation"}</TypewriterHeading>
              <a
                {...{
                  className: "text-link",
                  href: "/solutions/customer-management/",
                }}
              >
                Explore customer management
              </a>
            </article>
            <article {...{ className: "card" }}>
              <TypewriterHeading as="h3">{"Dealership operations"}</TypewriterHeading>
              <a
                {...{
                  className: "text-link",
                  href: "/solutions/dealership-management/",
                }}
              >
                Explore dealership operations
              </a>
            </article>
            <article {...{ className: "card" }}>
              <TypewriterHeading as="h3">{"Invoicing & financial control"}</TypewriterHeading>
              <a
                {...{
                  className: "text-link",
                  href: "/solutions/invoicing-accounting/",
                }}
              >
                Explore invoicing and accounting
              </a>
            </article>
            <article {...{ className: "card" }}>
              <TypewriterHeading as="h3">{"Technician productivity"}</TypewriterHeading>
              <a
                {...{
                  className: "text-link",
                  href: "/solutions/technician-productivity/",
                }}
              >
                Explore technician productivity
              </a>
            </article>
          </div>
        </div>
      </section>
    </main>
  );
}
