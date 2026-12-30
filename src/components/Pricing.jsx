import React, { useContext, useEffect, useState } from "react";
import { useSiteCopy } from "./SiteLanguage.jsx";
import TypewriterHeading from "./TypewriterHeading.jsx";
import SubscriptionSignup, { hasOnlineSignup } from "./SubscriptionSignup.jsx";
import { fairTradeOfferCents, monthlyPrice, subscriptionPlans, usd } from "../data/subscription-plans.js";
import { SubscriptionConnection, VisitorCountry, pricingRegion } from "../visitor-country.js";

export default function Pricing({ page = false, headingAs = page ? "h1" : "h2" }) {
  const country = useContext(VisitorCountry);
  const { copy } = useSiteCopy();
  const { status } = useContext(SubscriptionConnection);
  const blocked = status === "vpn" || status === "unavailable";
  const region = pricingRegion(country);
  const [previousChoice, setPreviousChoice] = useState("");

  useEffect(() => {
    if (!page) return;
    const choice = new URLSearchParams(window.location.search).get("plan");
    if (Object.hasOwn(subscriptionPlans, choice)) setPreviousChoice(choice);
  }, [page]);

  return (
    <section className="section subscription-pricing" id="plans">
      <div className="wrap">
        <div className="pricing-heading">
          <div>
            <TypewriterHeading as={headingAs}>{page ? "Compare subscription plans" : "Subscription Plans"}</TypewriterHeading>
          </div>
        </div>
        {page && <div className="pricing-guide">
          <p>{hasOnlineSignup
            ? "Compare what each plan includes. You’ll choose your plan after creating your account."
            : "Compare what each plan includes."}</p>
        </div>}
        {blocked && <p role="status">
          {status === "vpn" ? "Turn off your VPN to choose a plan." : "We couldn’t verify your connection. Reload the page to try again."}
        </p>}
        <div className="subscription-grid">
          {Object.entries(subscriptionPlans).map(([id, plan]) => {
            const offer = fairTradeOfferCents(plan, region);
            const price = monthlyPrice(plan, region);
            const planHeadingId = `plan-heading-${id}`;
            return (
            <article
              key={id}
              id={page ? `plan-${id}` : undefined}
              className={id === "growth" ? "subscription-plan featured" : "subscription-plan"}
              data-previous-choice={id === previousChoice || undefined}
            >
              <TypewriterHeading as="h3" id={planHeadingId}>{plan.name}</TypewriterHeading>
              <div className="plan-price">
                <small>{copy("From")} </small>
                {offer > 0 ? (
                  <span className="plan-price-pair">
                    <s className="plan-price-standard">{usd(Math.round(price * 100))}</s>
                    <strong className="plan-price-reduced">{usd(Math.round(price * 100) - offer)}</strong>
                  </span>
                ) : <strong>{usd(Math.round(price * 100))}</strong>}
                <small> / month</small>
              </div>
              {offer > 0 && (
                <p className="fine fair-trade-offer">{usd(offer)} off the standard monthly price for eligible Fair Trade Auto businesses. Eligibility is confirmed before billing.</p>
              )}
              <p className="plan-audience">{copy(plan.audience)}</p>
              {page && (
                <>
                  <h4>Plan features</h4>
                  <ul className="plan-capabilities">
                    {plan.focus.map((feature) => <li key={feature}>{copy(feature)}</li>)}
                  </ul>
                </>
              )}
              {id === "growth" && <span className="plan-fit">Recommended for growing teams</span>}
              {id === previousChoice && <span className="plan-fit">{copy("Viewing {plan}", { plan: copy(plan.name) })}</span>}
              <SubscriptionSignup planId={id} planHeadingId={planHeadingId} featured={id === "growth"} />
            </article>
            );
          })}
        </div>
        <p className="fine">
          All prices are in US dollars. <a className="text-link" href="/terms/?section=usage#usage-allowances">See usage allowances and charges in the Terms and Conditions</a>.
        </p>
        {page && (
          <p className="fine">
            Need a specific feature, such as supplier quote comparison? <a className="text-link" href="/contact/?type=general">Ask about plans</a>.
          </p>
        )}
      </div>
    </section>
  );
}
