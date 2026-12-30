import TypewriterHeading from "../components/TypewriterHeading.jsx";
import React from "react";
export default function PlatformPage() {
  return (
    <main {...{ id: "main" }}>
      <section {...{ className: "page-intro" }}>
        <div {...{ className: "wrap" }}>
          <span {...{ className: "eyebrow" }}>{"The KARSTATION platform"}</span>
          <TypewriterHeading>Your automotive command centre</TypewriterHeading>
          <p {...{ className: "intro" }}>
            {
              "Use KARSTATION for everyday estimates, jobs and billing. When the work involves more people, the same vehicle record connects your departments with customers and participating suppliers."
            }
          </p>
        </div>
      </section>
      <section {...{ className: "section " }}>
        <div {...{ className: "wrap" }}>
          <div {...{ className: "section-top" }}>
            <TypewriterHeading as="h2">What the command centre connects</TypewriterHeading>
          </div>
          <div className="comparison">
            <div>
              <TypewriterHeading as="h3">Inside your business</TypewriterHeading>
              <p>Carry the approved work from service reception to the technicians, parts team and accounts. See what is ready, what is waiting and who needs to act.</p>
            </div>
            <div>
              <TypewriterHeading as="h3">Across business relationships</TypewriterHeading>
              <p>Send estimates for customer approval, compare supplier quotes and carry approved purchases through to ordering. Keep those decisions linked to the repair.</p>
            </div>
          </div>
          <div className="actions">
            <a className="button" href="/pricing/">Compare plans</a>
            <a className="button outline" href="/how-it-works.html">See how it works</a>
          </div>
        </div>
      </section>
      <section {...{ className: "section soft" }}>
        <div {...{ className: "wrap" }}>
          <div {...{ className: "section-top" }}>
            <span {...{ className: "eyebrow" }}>{"Commercial priorities"}</span>
            <TypewriterHeading as="h2">{"Where your business can grow"}</TypewriterHeading>
          </div>
          <div {...{ className: "grid " }}>
            <article {...{ className: "card" }}>
              <TypewriterHeading as="h3">{"Leaner support operations"}</TypewriterHeading>
              <p>
                {
                  "Give your team one place to check job status and see what needs to happen next."
                }
              </p>
            </article>
            <article {...{ className: "card" }}>
              <TypewriterHeading as="h3">{"More productive skilled time"}</TypewriterHeading>
              <p>
                {
                  "Help owners focus investment on technicians and the work customers pay for."
                }
              </p>
            </article>
            <article {...{ className: "card" }}>
              <TypewriterHeading as="h3">{"Better inventory return"}</TypewriterHeading>
              <p>
                {"Keep stock visible and traceable through its commercial use."}
              </p>
            </article>
            <article {...{ className: "card" }}>
              <TypewriterHeading as="h3">{"A continuing customer relationship"}</TypewriterHeading>
              <p>
                {
                  "Support the next sale and repeat visit with built-in automation."
                }
              </p>
            </article>
          </div>
        </div>
      </section>
    </main>
  );
}
