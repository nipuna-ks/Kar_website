import TypewriterHeading from "../components/TypewriterHeading.jsx";
import React from "react";
export default function ValuePage() {
  return (
    <main id="main" className="icounter-page">
      <section {...{ className: "page-intro" }}>
        <div {...{ className: "wrap" }}>
          <span {...{ className: "eyebrow" }}>{"For workshops"}</span>
          <TypewriterHeading>{"What your workshop gains with KARSTATION"}</TypewriterHeading>
          <p {...{ className: "intro" }}>
            {
              "Help customers approve larger repairs and see how your business is performing."
            }
          </p>
        </div>
      </section>
      <section {...{ className: "section" }}>
        <div {...{ className: "wrap" }}>
          {"\n      "}
          <div {...{ className: "growth-grid two" }}>
            <article {...{ className: "card" }}>
              <TypewriterHeading as="h2">{"Win more large jobs"}</TypewriterHeading>
              <div className="image-backing-pad"><img
                className="editorial-photo feature-photo"
                src="/assets/benefit-larger-jobs.webp"
                srcSet="/assets/benefit-larger-jobs-480.webp 480w, /assets/benefit-larger-jobs.webp 900w"
                sizes="(max-width: 599px) 90vw, (max-width: 1100px) 50vw, 30vw"
                width="900" height="600" loading="lazy" decoding="async"
                alt="Service advisor discussing a larger repair with a customer, with two cash stacks beside the card terminal"
              /></div>
              <p>
                {
                  "When the upfront bill makes a customer hesitate, offer eligible cardholders an Easy Payment Plan. Spreading the cost can make it easier for them to approve the repair and for your workshop to win the job."
                }
              </p>
            </article>
            <article {...{ className: "card" }}>
              <TypewriterHeading as="h2">{"Build trust with clear, consistent charges"}</TypewriterHeading>
              <div className="image-backing-pad"><img
                className="editorial-photo feature-photo"
                src="/assets/benefit-consistent-charges.webp"
                srcSet="/assets/benefit-consistent-charges-480.webp 480w, /assets/benefit-consistent-charges.webp 900w"
                sizes="(max-width: 599px) 90vw, (max-width: 1100px) 50vw, 30vw"
                width="900" height="600" loading="lazy" decoding="async"
                alt="Advisor explaining itemised parts and labour charges to a customer at a workshop desk"
              /></div>
              <p>
                {
                  "Build an estimate using preloaded vehicle data, approved standard rates and recommended labour times. Show the parts and labour on an itemised estimate, then record what the customer approved. Both sides can refer to the agreed work if a charge is questioned."
                }
              </p>
            </article>
            <article {...{ className: "card" }}>
              <TypewriterHeading as="h2">{"Focus on the job"}</TypewriterHeading>
              <div className="image-backing-pad"><img
                className="editorial-photo feature-photo"
                src="/assets/benefit-focus-job.webp"
                srcSet="/assets/benefit-focus-job-480.webp 480w, /assets/benefit-focus-job.webp 900w"
                sizes="(max-width: 599px) 90vw, (max-width: 1100px) 50vw, 30vw"
                width="900" height="600" loading="lazy" decoding="async"
                alt="Technician fitting an engine oil filter with matching service parts nearby"
              /></div>
              <p>
                {
                  "Select the make, model and variant to find the right engine and transmission oils, spark plugs, engine oil filters, air filters and other service items. Look up brake pads, shock absorbers and other brake and suspension parts in the same place. Spend less time guessing or searching online and get on with the job."
                }
              </p>
            </article>
            <article {...{ className: "card" }}>
              <TypewriterHeading as="h2">{"Buy parts and supplies directly"}</TypewriterHeading>
              <div className="image-backing-pad"><img
                className="editorial-photo feature-photo"
                src="/assets/benefit-direct-parts.webp"
                srcSet="/assets/benefit-direct-parts-480.webp 480w, /assets/benefit-direct-parts.webp 900w"
                sizes="(max-width: 599px) 90vw, (max-width: 1100px) 50vw, 30vw"
                width="900" height="600" loading="lazy" decoding="async"
                alt="Split view of a parts manufacturing line and a workshop, connected by two people holding a brake disc"
              /></div>
              <p>
                {
                  "Find parts, materials and consumables from participating manufacturers and importers. Compare prices and order directly to save time and protect your margin."
                }
              </p>
            </article>
            <article {...{ className: "card" }}>
              <TypewriterHeading as="h2">{"Know what’s in stock and what each job used"}</TypewriterHeading>
              <div className="image-backing-pad"><img
                className="editorial-photo feature-photo"
                src="/assets/benefit-stock-usage.webp"
                srcSet="/assets/benefit-stock-usage-480.webp 480w, /assets/benefit-stock-usage.webp 900w"
                sizes="(max-width: 599px) 90vw, (max-width: 1100px) 50vw, 30vw"
                width="900" height="600" loading="lazy" decoding="async"
                alt="Storekeeper scanning a parts label while a technician collects a job-specific parts tray"
              /></div>
              <p>
                {
                  "Raise purchase orders, record deliveries and allocate stock to jobs. Include the parts used on the invoice so they can be accounted for."
                }
              </p>
            </article>
            <article {...{ className: "card" }}>
              <TypewriterHeading as="h2">{"Keep jobs moving from booking to handover"}</TypewriterHeading>
              <div className="image-backing-pad"><img
                className="editorial-photo feature-photo"
                src="/assets/benefit-job-handover.webp"
                srcSet="/assets/benefit-job-handover-480.webp 480w, /assets/benefit-job-handover.webp 900w"
                sizes="(max-width: 599px) 90vw, (max-width: 1100px) 50vw, 30vw"
                width="900" height="600" loading="lazy" decoding="async"
                alt="Service advisor handing over a vehicle job card to a workshop technician"
              /></div>
              <p>
                {
                  "Carry the vehicle details, findings and approvals into the job card. Assign work, track progress, record quality checks and see which jobs need attention. When work changes hands, the next person can see what was approved, what’s done and what remains."
                }
              </p>
            </article>
            <article {...{ className: "card" }}>
              <TypewriterHeading as="h2">{"See what was billed and what was paid"}</TypewriterHeading>
              <div className="image-backing-pad"><img
                className="editorial-photo feature-photo"
                src="/assets/benefit-billing-paid.webp"
                srcSet="/assets/benefit-billing-paid-480.webp 480w, /assets/benefit-billing-paid.webp 900w"
                sizes="(max-width: 599px) 90vw, (max-width: 1100px) 50vw, 30vw"
                width="900" height="600" loading="lazy" decoding="async"
                alt="Service advisor showing a customer brake components and filters arranged on a protective floor mat beside the invoice desk"
              /></div>
              <p>
                {
                  "Invoice the approved work and parts used, take online payments and track payment status so the team knows where to follow up."
                }
              </p>
            </article>
            <article {...{ className: "card" }}>
              <TypewriterHeading as="h2">{"Keep customers informed and bring them back"}</TypewriterHeading>
              <div className="image-backing-pad"><img
                className="editorial-photo feature-photo"
                src="/assets/benefit-customer-return.webp"
                srcSet="/assets/benefit-customer-return-480.webp 480w, /assets/benefit-customer-return.webp 900w"
                sizes="(max-width: 599px) 90vw, (max-width: 1100px) 50vw, 30vw"
                width="900" height="600" loading="lazy" decoding="async"
                alt="Service advisor sending a reminder while a returning customer arrives at the workshop"
              /></div>
              <p>
                {
                  "Share job updates, keep vehicle service history and use service reminders to give customers a clear reason to return."
                }
              </p>
            </article>
            <article className="card">
              <TypewriterHeading as="h2">See what your workshop earned</TypewriterHeading>
              <p>Review income and expenses together so you can decide where to follow up or reduce costs.</p>
              <a className="text-link" href="/features/#icounter-example">View the sample profit and loss statement</a>
            </article>
            <article {...{ className: "card" }}>
              <TypewriterHeading as="h2">{"Handle day-to-day HR in the same platform"}</TypewriterHeading>
              <div className="image-backing-pad"><img
                className="editorial-photo feature-photo"
                src="/assets/benefit-hr.webp"
                srcSet="/assets/benefit-hr-480.webp 480w, /assets/benefit-hr.webp 900w"
                sizes="(max-width: 599px) 90vw, (max-width: 1100px) 50vw, 30vw"
                width="900" height="600" loading="lazy" decoding="async"
                alt="Workshop manager and HR coordinator reviewing staff attendance and a technician roster"
              /></div>
              <p>
                {
                  "Keep staff profiles and attendance together. Use those records when reviewing staffing and assigning work."
                }
              </p>
            </article>
            <article {...{ className: "card" }}>
              <TypewriterHeading as="h2">{"Control who sees sensitive information"}</TypewriterHeading>
              <div className="image-backing-pad"><img
                className="editorial-photo feature-photo"
                src="/assets/benefit-permissions.webp"
                srcSet="/assets/benefit-permissions-480.webp 480w, /assets/benefit-permissions.webp 900w"
                sizes="(max-width: 599px) 90vw, (max-width: 1100px) 50vw, 30vw"
                width="900" height="600" loading="lazy" decoding="async"
                alt="Workshop owner and service manager reviewing staff access permissions in an office"
              /></div>
              <p>
                {
                  "Decide what each staff member can see with role-based access and a range of user permissions. For example, restrict customer contact details, parts purchase costs and selling prices to authorised staff, or keep profit and loss reports visible to one designated user. These controls help protect customer and business information and support your workshop’s data protection obligations."
                }
              </p>
            </article>
            <article {...{ className: "card" }}>
              <TypewriterHeading as="h2">{"See where the business needs your attention"}</TypewriterHeading>
              <div className="image-backing-pad"><img
                className="editorial-photo feature-photo"
                src="/assets/benefit-business-attention.webp"
                srcSet="/assets/benefit-business-attention-480.webp 480w, /assets/benefit-business-attention.webp 900w"
                sizes="(max-width: 599px) 90vw, (max-width: 1100px) 50vw, 30vw"
                width="900" height="600" loading="lazy" decoding="async"
                alt="Owner and operations manager reviewing figures while overlooking active workshop bays"
              /></div>
              <p>
                {
                  "Review jobs, stock and payments together. Use the figures to spot bottlenecks, review costs and decide where to train, hire or add capacity."
                }
              </p>
            </article>
          </div>
          {"\n      "}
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
