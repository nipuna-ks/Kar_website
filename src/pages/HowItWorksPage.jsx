import React from "react";
import ConnectedOperations from "../components/ConnectedOperations.jsx";
import TypewriterHeading from "../components/TypewriterHeading.jsx";
import Workflow from "../components/Workflow.jsx";

export default function HowItWorksPage() {
  return (
    <main id="main" className="icounter-page how-it-works">
      <ConnectedOperations />
      <section className="section" id="estimate" aria-labelledby="ready-heading">
        <div className="wrap process-content">
          <TypewriterHeading as="h2" id="ready-heading">From vehicle details to a clear estimate</TypewriterHeading>
          <div className="process-split">
            <ol className="estimate-flow process-steps">
              <li>
                <h3>Select the vehicle</h3>
                <p>Find the make, model and variant in KARSTATION.</p>
              </li>
              <li>
                <h3>Build the quote</h3>
                <p>Look up service parts and fluids, and use recommended labour times to prepare the estimate.</p>
              </li>
              <li>
                <h3>Explain the price</h3>
                <p>Show customers the parts and labour behind the estimate before they approve the work.</p>
              </li>
            </ol>
            <img className="process-photo" src="/assets/workshop-team.webp" width="1200" height="800" loading="lazy" decoding="async" alt="Workshop technicians and service advisors coordinating work beside a vehicle" />
          </div>
        </div>
      </section>
      <section className="section" aria-labelledby="workflow-heading">
        <div className="wrap">
          <div className="section-top">
            <span className="eyebrow">Explore the model</span>
            <TypewriterHeading as="h2" id="workflow-heading">Work, stock and relationships.</TypewriterHeading>
          </div>
          <Workflow />
        </div>
      </section>
      <section className="section" aria-labelledby="automatic-work-title">
        <div className="wrap process-content">
          <TypewriterHeading as="h2" id="automatic-work-title">See what happens automatically</TypewriterHeading>
          <ol className="estimate-flow process-steps process-checks">
            <li><h3>Start with a trigger</h3><p>Identify what starts the process and which vehicle and job details are already available.</p></li>
            <li><h3>Follow the next action</h3><p>See which details carry forward into the next step.</p></li>
            <li><h3>Identify the decision</h3><p>Check which approvals and exceptions need a person to make the decision.</p></li>
            <li><h3>Check the outcome</h3><p>Trace the result to the completed job, payment or next customer interaction.</p></li>
          </ol>
        </div>
      </section>
      <section className="section" aria-label="Next steps">
        <div className="wrap actions">
          <a className="button outline" href="/features/">Explore features</a>
          <a className="button" href="/pricing/">Compare plans</a>
        </div>
      </section>
    </main>
  );
}
