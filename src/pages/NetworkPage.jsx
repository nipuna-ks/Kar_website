import TypewriterHeading from "../components/TypewriterHeading.jsx";
import React from "react";
export default function NetworkPage() {
  return (
    <main {...{ id: "main" }}>
      <section {...{ className: "page-intro" }}>
        <div {...{ className: "wrap" }}>
          <span {...{ className: "eyebrow" }}>
            {"The automotive ecosystem"}
          </span>
          <TypewriterHeading>{"Connected by the vehicle."}</TypewriterHeading>
          <p {...{ className: "intro" }}>
            {
              "See where your business fits in vehicle inspection, repairs, parts supply and servicing."
            }
          </p>
        </div>
      </section>
      <section {...{ className: "section", id: "participate" }}>
        <div {...{ className: "wrap" }}>
          {"\n      "}
          <TypewriterHeading as="h2">{"Find your place in the network"}</TypewriterHeading>
          {"\n      "}
          <p {...{ className: "intro" }}>
            {
              "A workshop identifies what the vehicle needs. Dealers and service teams coordinate the work. Manufacturers, importers and suppliers help get the right part to the job. Inspection and certification centres assess vehicles against applicable standards."
            }
          </p>
          {"\n      "}
          <div {...{ className: "ecosystem-grid" }}>
            {"\n      "}
            <article>
              <TypewriterHeading as="h3">{"Independent workshops"}</TypewriterHeading>
              <p>
                {
                  "Manage the repair from booking to payment. Give your team clear job instructions and keep a service history for each vehicle."
                }
              </p>
              <a
                {...{
                  className: "text-link",
                  href: "/solutions/workshop-management/",
                }}
              >
                {"Explore workshop operations "}
              </a>
            </article>
            {"\n      "}
            <article>
              <TypewriterHeading as="h3">{"Authorised dealers"}</TypewriterHeading>
              <p>
                {
                  "Coordinate aftersales, workshop teams and parts operations around each vehicle. See where work needs attention across departments and branches."
                }
              </p>
              <a
                {...{
                  className: "text-link",
                  href: "/solutions/dealership-management/",
                }}
              >
                {"Explore dealer operations "}
              </a>
            </article>
            {"\n      "}
            <article>
              <TypewriterHeading as="h3">{"Parts manufacturers"}</TypewriterHeading>
              <p>
                {
                  "Explore how product ranges and vehicle fitment information can connect with what workshops and dealers need for repairs."
                }
              </p>
              <a className="text-link" href="/contact/?type=general">
                {"Manufacturer enquiries "}
              </a>
            </article>
            {"\n      "}
            <article>
              <TypewriterHeading as="h3">{"Importers, suppliers and distributors"}</TypewriterHeading>
              <p>
                {
                  "Explore how catalogues, parts enquiries and orders can follow demand from the workshop floor."
                }
              </p>
              <a className="text-link" href="/contact/?type=general">
                {"Supplier enquiries "}
              </a>
            </article>
            <article id="inspection-and-certification-centres">
              <TypewriterHeading as="h3">Inspection and certification centres</TypewriterHeading>
              <p>For MOT stations, roadworthiness testing centres and other authorised inspection providers. Record vehicle details, inspection findings and retest outcomes.</p>
            </article>
            {"\n    "}
          </div>
          {"\n      "}
          <p>Provide recovery, fleet services or another automotive service? <a className="text-link" href="/contact/?type=general">Enquire about joining</a></p>
          <div {...{ className: "actions" }}>
            <a {...{ className: "button outline plans-width-cta", href: "/pricing/#plans" }}>
              {"See subscription plans"}
            </a>
          </div>
          {"\n    "}
        </div>
      </section>
    </main>
  );
}
