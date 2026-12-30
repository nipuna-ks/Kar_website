import TypewriterHeading from "../components/TypewriterHeading.jsx";
import Pricing from "../components/Pricing.jsx";
import React from "react";
export default function Home() {
  return (
    <main id="main" className="icounter-page">
      <section {...{ className: "hero conversion-hero" }}>
        <div {...{ className: "wrap hero-grid" }}>
          {"\n      "}
          <div {...{ className: "hero-copy" }}>
            <span {...{ className: "eyebrow light" }}>
              {"Automotive business automation"}
            </span>
            {"\n      "}
            <TypewriterHeading>{"One command centre for your entire automotive business."}</TypewriterHeading>
            {"\n      "}
            <p>
              {
                "From the first booking to the final tax invoice, manage every step in one place. Connect your team, customers and suppliers, and see where you can save time, protect margins and grow your profits."
              }
            </p>
            <div className="actions hero-actions">
              <a className="button" href="/account/signup/?open=1">Subscribe</a>
              <a className="button outline" href="/pricing/">Compare plans</a>
              <a className="button outline" href="/how-it-works.html#repair-example">Follow a repair</a>
            </div>
            {"\n      "}
            {"\n      "}
          </div>
          {"\n      "}
          <div className="image-backing-pad"><img
            {...{
              className: "editorial-photo home-command-photo",
              src: "/assets/home-karstation-racing.webp",
              srcSet:
                "/assets/home-karstation-racing-480.webp 480w, /assets/home-karstation-racing-840.webp 840w, /assets/home-karstation-racing.webp 1200w",
              sizes:
                "(max-width: 599px) calc(100vw - 32px), (max-width: 899px) calc(100vw - 64px), (max-width: 1000px) calc(100vw - clamp(232px, 35vw, 460px) - 32px), min(1260px, calc(100vw - clamp(232px, 35vw, 460px) - 64px))",
              width: "1200",
              height: "674",
              fetchPriority: "high",
              decoding: "async",
              alt: "Blue KARSTATION racing car alongside red and orange racing cars, above the KARSTATION pit canopy and team",
            }}
          /></div>
          {"\n    "}
        </div>
      </section>
      <section className="section" id="ecosystem" aria-labelledby="home-explore-heading">
        <div className="wrap">
          <TypewriterHeading as="h2" id="home-explore-heading">Explore KARSTATION</TypewriterHeading>
          <div className="grid home-topic-grid">
            <article className="card" id="connected-operations">
              <TypewriterHeading as="h3">How it works</TypewriterHeading>
              <p>Follow a repair through the people and decisions that move it forward.</p>
              <a className="text-link" href="/how-it-works.html#repair-example">Open the repair walkthrough</a>
            </article>
            <article className="card">
              <TypewriterHeading as="h3">Business types</TypewriterHeading>
              <p>Find where your workshop, dealership, parts business or inspection and certification centre fits in the network.</p>
              <a className="text-link" href="/network.html#participate">Explore business types</a>
            </article>
            <article className="card" id="subscription-benefits">
              <TypewriterHeading as="h3">Workshop benefits</TypewriterHeading>
              <p>See what changes for your team and customers in the workshop.</p>
              <a className="text-link" href="/value.html">Explore workshop benefits</a>
            </article>
            <article className="card" id="icounter-example">
              <TypewriterHeading as="h3">Features</TypewriterHeading>
              <p>Browse what KARSTATION can do, from estimates and job cards to stock and reporting.</p>
              <a className="text-link" href="/features/">Explore features</a>
            </article>
          </div>
        </div>
      </section>
      <Pricing />
    </main>
  );
}
