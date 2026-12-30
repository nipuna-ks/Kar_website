import assert from "node:assert/strict";
import test from "node:test";
import {
  subscriptionCurrency, subscriptionPlans, usageItems, usd,
  extraUserCents, fairTradeOfferCents, monthlyPrice, inspectionCentreBusinessType,
  inspectionCentreOffer,
} from "../src/data/subscription-plans.js";

test("all subscription amounts use an explicit USD code and two decimal places", () => {
  assert.equal(subscriptionCurrency, "USD");
  assert.equal(usd(0), "USD 0.00");
  assert.equal(usd(15), "USD 0.15");
  assert.equal(usd(217), "USD 2.17");
  for (const plan of Object.values(subscriptionPlans)) {
    for (const region of ["lk", "international", "premium"]) {
      const cents = [
        Math.round(monthlyPrice(plan, region) * 100),
        Math.round(monthlyPrice(plan, region, plan.includedTeamSize + 7) * 100),
        extraUserCents(plan, region), fairTradeOfferCents(plan, region),
      ];
      for (const amount of cents) assert.match(usd(amount), /^USD \d+\.\d{2}$/);
    }
  }
  for (const item of usageItems) {
    for (const rate of item.rates) if (rate) assert.match(usd(rate[1]), /^USD \d+\.\d{2}$/);
  }
  const offer = inspectionCentreOffer("LK", inspectionCentreBusinessType);
  assert.equal(usd(offer.monthlyBaseCents), "USD 20.00");
  assert.equal(usd(offer.monthlyBaseCents - offer.monthlyDiscountCents), "USD 0.00");
});
