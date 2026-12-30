import React from "react";
import TypewriterHeading from "./TypewriterHeading.jsx";
import { useSiteCopy } from "./SiteLanguage.jsx";
import { extraUserCents, includedFeatures, subscriptionPlans, usageItems, usd } from "../data/subscription-plans.js";
import markets from "../data/pricing-markets.json";

const plans = Object.values(subscriptionPlans);

export default function SubscriptionUsageSchedule({ id = "usage-allowances" }) {
  const { copy } = useSiteCopy();
  return (
    <section id={id} aria-labelledby={`${id}-heading`}>
      <TypewriterHeading as="h2" id={`${id}-heading`}>Schedule 5 — Usage allowances and charges</TypewriterHeading>
      <p>This schedule applies under clause 7. All amounts are in US dollars. Monthly allowances reset each billing month. Quoted charges, applicable taxes and any agreed exceptions are shown before confirmation.</p>
      <div className="pricing-usage-scroll" role="region" aria-label="Plan usage comparison" tabIndex={0}>
        <table className="pricing-usage-table">
          <caption>Monthly allowances and charges for standard plans</caption>
          <thead>
            <tr><th scope="col">Feature</th>{plans.map(({ name }) => <th key={name} scope="col">{name}</th>)}</tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">Users included</th>
              {plans.map(plan => <td key={plan.name}>{plan.includedTeamSize}</td>)}
            </tr>
            {usageItems.map(({ id, label, rates }) => (
              <tr key={id}>
                <th scope="row">{copy(label)}</th>
                {rates.map((rate, index) => (
                  <td key={plans[index].name}>{rate
                    ? <>{rate[0] > 0 && <>{rate[0]} included<br /></>}{usd(rate[1])} {rate[0] > 0 ? "per extra item" : "per item"}</>
                    : "Unavailable"}</td>
                ))}
              </tr>
            ))}
            <tr>
              <th scope="row">{copy("HRM and monthly payroll")}</th>
              {plans.map(({ name, includedTeamSize }) => (
                <td key={name}>{copy(includedTeamSize === 1 ? "1 user included" : "{count} users included", { count: includedTeamSize })}</td>
              ))}
            </tr>
            {includedFeatures.map(([label, availability]) => (
              <tr key={label}><th scope="row">{copy(label)}</th>{availability.map((included, index) => (
                <td key={plans[index].name}>{included ? "Included" : "Unavailable"}</td>
              ))}</tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="pricing-usage-scroll" role="region" aria-label="Additional user charges" tabIndex={0}>
        <table className="pricing-usage-table">
          <caption>Monthly charge per user above the included allowance</caption>
          <thead>
            <tr><th scope="col">Billing market</th>{plans.map(({ name }) => <th key={name} scope="col">{name}</th>)}</tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">Sri Lanka</th>
              {plans.map(plan => <td key={plan.name}>{usd(extraUserCents(plan, "lk"))}</td>)}
            </tr>
            <tr>
              <th scope="row">Listed markets</th>
              {plans.map(plan => <td key={plan.name}>{usd(extraUserCents(plan, "premium"))}</td>)}
            </tr>
            <tr>
              <th scope="row">All other markets</th>
              {plans.map(plan => <td key={plan.name}>{usd(extraUserCents(plan, "international"))}</td>)}
            </tr>
          </tbody>
        </table>
      </div>
      <p>Listed markets (country or territory codes) <span lang="en">{markets.premiumCountries.join(", ")}</span>.</p>
      <p>Where the Sri Lanka inspection and certification centre offer applies, it includes one Admin Plus user and one Technician. Additional users require a separate plan or order.</p>
    </section>
  );
}
