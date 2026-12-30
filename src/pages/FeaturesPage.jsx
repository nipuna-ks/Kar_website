import ICounterExample from "../components/ICounterExample.jsx";
import TypewriterHeading from "../components/TypewriterHeading.jsx";
import React from "react";
export default function FeaturesPage() {
  return (
    <main id="main" className="icounter-page">
      <section {...{ className: "page-intro" }}>
        <div {...{ className: "wrap" }}>
          <span {...{ className: "eyebrow" }}>{"KARSTATION"}</span>
          <TypewriterHeading>{"Features"}</TypewriterHeading>
          <p {...{ className: "intro" }}>
            {
              "Manage the workshop from the first estimate through payment and reporting."
            }
          </p>
        </div>
      </section>
      <section {...{ className: "section" }}>
        <div {...{ className: "wrap" }}>
          {"\n      "}
          <p {...{ className: "fine" }}>
            {
              "Features and limits vary by plan and location. Confirm availability for your business when choosing a plan."
            }
          </p>
          {"\n      "}
          <div {...{ className: "growth-grid two" }}>
            <article className="card" id="vehicle-data-and-estimates">
              <TypewriterHeading as="h2">{"Vehicle data and estimates"}</TypewriterHeading>
              <div className="image-backing-pad"><img
                {...{
                  className: "editorial-photo feature-photo",
                  src: "/assets/feature-estimates.webp",
                  width: "900",
                  height: "600",
                  loading: "lazy",
                  decoding: "async",
                  alt: "Service advisor checking vehicle details with a tablet and service parts nearby",
                }}
              /></div>
              <ul>
                <li>{"Preloaded vehicle makes, models and variants"}</li>
                <li>
                  {
                    "Vehicle-specific engine and transmission oil specifications"
                  }
                </li>
                <li>
                  {
                    "Search for spark plugs, oil filters, air filters and other service items by make, model and variant"
                  }
                </li>
                <li>
                  {
                    "Fitment references for brake pads, shock absorbers and other brake and suspension parts"
                  }
                </li>
                <li>
                  {"Recommended labour times for service and repair jobs"}
                </li>
                <li>
                  {
                    "Approved standard rates, itemised estimates and recorded customer approvals"
                  }
                </li>
              </ul>
            </article>
            <article className="card" id="vehicle-checks">
              <TypewriterHeading as="h2">{"Vehicle inspections and health checks"}</TypewriterHeading>
              <div className="image-backing-pad"><img
                {...{
                  className: "editorial-photo feature-photo",
                  src: "/assets/feature-vehicle-inspection.webp",
                  width: "900",
                  height: "600",
                  loading: "lazy",
                  decoding: "async",
                  alt: "Technician checking tyre tread while a service advisor records the inspection on a tablet",
                }}
              /></div>
              <ul>
                <li>
                  {
                    "Vehicle condition checks against applicable standards"
                  }
                </li>
                <li>
                  {
                    "Check vehicle condition and safety before a purchase or sale"
                  }
                </li>
                <li>
                  {
                    "Record findings in a report customers can share with a buyer or seller"
                  }
                </li>
              </ul>
              <h3 className="inspection-schemes-heading">Mandatory inspections by location</h3>
              <ul>
                <li><a href="https://www.gov.uk/getting-an-mot">MOT – UK</a></li>
                <li><a href="https://www.gov.uk/mot-for-hgv-buses-and-trailers/overview">HGV, Bus and Trailer Annual Test – GB</a></li>
                <li><a href="https://road-safety.transport.ec.europa.eu/eu-road-safety-policy/priorities/safe-vehicles/vehicle-inspection_en">Periodic Roadworthiness Test – EU</a></li>
                <li><a href="https://vehicleinspection.nzta.govt.nz/downloadPdf/1243#page=1">Warrant of Fitness (WoF) / Certificate of Fitness (CoF) – NZ</a></li>
                <li><a href="https://onemotoring.lta.gov.sg/content/onemotoring/home/owning/ongoing-car-costs/inspection.html">LTA Periodic Vehicle Inspection – SG</a></li>
                <li><a href="https://www.service.nsw.gov.au/transaction/get-a-safety-inspection-report-pink-slip">Pink Slip (NSW) – AU</a></li>
                <li><a href="https://qr.dmv.ca.gov/portal/vehicle-registration/smog-inspections/">Smog Check (California) – US</a></li>
              </ul>
            </article>
            <article {...{ className: "card" }}>
              <TypewriterHeading as="h2">{"Workshop jobs and teams"}</TypewriterHeading>
              <div className="image-backing-pad"><img
                {...{
                  className: "editorial-photo feature-photo",
                  src: "/assets/feature-jobs.webp",
                  width: "900",
                  height: "600",
                  loading: "lazy",
                  decoding: "async",
                  alt: "Technicians handing over a job sheet beside a vehicle lift",
                }}
              /></div>
              <ul>
                <li>{"Online bookings, vehicle intake and job cards"}</li>
                <li>
                  {
                    "Technician assignment, approved work instructions and progress updates"
                  }
                </li>
                <li>
                  {"Quality checks, job handovers and vehicle service history"}
                </li>
              </ul>
            </article>
            <article className="card" id="data-security-privileges">
              <TypewriterHeading as="h2">{"Data security and access permissions"}</TypewriterHeading>
              <div className="image-backing-pad"><img
                {...{
                  className: "editorial-photo feature-photo",
                  src: "/assets/feature-data-privileges.webp",
                  width: "900",
                  height: "600",
                  loading: "lazy",
                  decoding: "async",
                  alt: "Workshop manager reviewing user permissions with a service advisor",
                }}
              /></div>
              <ul>
                <li>
                  {
                    "Assign privileges by role to control who can access sensitive workshop data"
                  }
                </li>
                <li>
                  {
                    "Examples include access to job records, customer contact details, parts purchase costs and selling prices"
                  }
                </li>
                <li>
                  {
                    "Restricted access to profit and loss reports for a designated user"
                  }
                </li>
              </ul>
            </article>
            <article className="card" id="supply-chain-and-procurement">
              <TypewriterHeading as="h2">{"Supply chain and procurement"}</TypewriterHeading>
              <div className="image-backing-pad"><img
                {...{
                  className: "editorial-photo feature-photo",
                  src: "/assets/parts-team.webp",
                  width: "900",
                  height: "600",
                  loading: "lazy",
                  decoding: "async",
                  alt: "Two team members checking a brake disc at a parts counter",
                }}
              /></div>
              <ul>
                <li>
                  {
                    "Catalogues from participating manufacturers and importers, with prices and direct ordering for parts and workshop supplies"
                  }
                </li>
                <li>
                  {
                    "Purchase requests and procurement approvals before issuing purchase orders"
                  }
                </li>
                <li>
                  {"Live bidding for the same request from multiple suppliers"}
                </li>
                <li>
                  {
                    "Bid comparison, part and supplier selection, and a record of the reason for your choice when required"
                  }
                </li>
              </ul>
            </article>
            <article className="card" id="parts-and-inventory">
              <TypewriterHeading as="h2">{"Parts and inventory"}</TypewriterHeading>
              <div className="image-backing-pad"><img
                {...{
                  className: "editorial-photo feature-photo",
                  src: "/assets/feature-inventory-mobile.webp",
                  width: "900",
                  height: "600",
                  loading: "lazy",
                  decoding: "async",
                  alt: "Stockroom worker scanning a QR code on a boxed part with a KARSTATION-labelled smartphone",
                }}
              /></div>
              <ul>
                <li>{"Records of goods received"}</li>
                <li>
                  {"Stock visibility, stock movements and allocation to jobs"}
                </li>
                <li>
                  {
                    "Track parts from purchase to use or sale, and link them to invoices"
                  }
                </li>
              </ul>
            </article>
            <article {...{ className: "card" }}>
              <TypewriterHeading as="h2">{"Customer communication"}</TypewriterHeading>
              <div className="image-backing-pad"><img
                {...{
                  className: "editorial-photo feature-photo",
                  src: "/assets/feature-customer-job-update.webp",
                  width: "900",
                  height: "600",
                  loading: "lazy",
                  decoding: "async",
                  alt: "Split scene of a service advisor in a workshop office and a customer at a board meeting receiving a phone message: Your vehicle’s job is complete.",
                }}
              /></div>
              <ul>
                <li>{"Customer and vehicle records"}</li>
                <li>{"Job updates and service reminders"}</li>
                <li>{"Customer follow-up and repeat-service workflows"}</li>
              </ul>
            </article>
            <article {...{ className: "card" }}>
              <TypewriterHeading as="h2">{"Invoicing and payments"}</TypewriterHeading>
              <div className="image-backing-pad"><img
                {...{
                  className: "editorial-photo feature-photo",
                  src: "/assets/feature-payments-instalments.webp",
                  width: "900",
                  height: "600",
                  loading: "lazy",
                  decoding: "async",
                  alt: "Customer tapping a credit card beside an illustrative 24-month instalment sign",
                }}
              /></div>
              <ul>
                <li>
                  {"Invoices linked to the work performed and parts used"}
                </li>
                <li>{"Online payments and payment status tracking"}</li>
                <li>
                  {
                    "Easy Payment Plans for eligible cardholders paying a workshop repair bill"
                  }
                </li>
              </ul>
            </article>
            <ICounterExample />
            <article {...{ className: "card" }}>
              <TypewriterHeading as="h2">{"HR and business oversight"}</TypewriterHeading>
              <div className="image-backing-pad"><img
                {...{
                  className: "editorial-photo feature-photo",
                  src: "/assets/feature-staff-interview.webp",
                  width: "900",
                  height: "600",
                  loading: "lazy",
                  decoding: "async",
                  alt: "HR professional interviewing a candidate in an office next to the workshop",
                }}
              /></div>
              <ul>
                <li>{"Staff profiles and attendance"}</li>
                <li>
                  {"Job, stock and payment visibility for owners and managers"}
                </li>
                <li>
                  {
                    "Workshop and parts coordination across departments and branches"
                  }
                </li>
              </ul>
            </article>
          </div>
          {"\n      "}
          <div {...{ className: "actions" }}>
            <a {...{ className: "button plans-width-cta", href: "/pricing/#plans" }}>
              {"See subscription plans"}
            </a>
          </div>
          {"\n    "}
        </div>
      </section>
    </main>
  );
}
