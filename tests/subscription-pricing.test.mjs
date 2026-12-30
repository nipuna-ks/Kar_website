import assert from "node:assert/strict";
import test from "node:test";
import { extraUserCents, fairTradeOfferCents, includedFeatures, inspectionCentreBusinessType, inspectionCentreOffer, monthlyPrice, subscriptionPlans, usageItems } from "../src/data/subscription-plans.js";

const { starter, growth, enterprise } = subscriptionPlans;

test("uses the regional base rate up to the included team size", () => {
  assert.equal(monthlyPrice(starter, "lk", 1), 25);
  assert.equal(monthlyPrice(growth, "lk", 10), 60);
  assert.equal(monthlyPrice(enterprise, "lk", 20), 100);
  assert.equal(monthlyPrice(growth, "international", 1), 65);
  assert.equal(monthlyPrice(growth, "international", 10), 65);
  assert.equal(monthlyPrice(enterprise, "premium", 20), 290);
  assert.equal(monthlyPrice(enterprise, "premium"), 290);
});

test("charges a fixed cent-rounded rate for every user above the allowance", () => {
  assert.equal(monthlyPrice(starter, "lk", 2), 40);
  assert.equal(monthlyPrice(growth, "lk", 11), 63.50);
  assert.equal(monthlyPrice(growth, "lk", 100), 375);
  assert.equal(monthlyPrice(enterprise, "lk", 21), 102.17);
  assert.equal(monthlyPrice(enterprise, "lk", 30), 121.70);
  assert.equal(extraUserCents(enterprise, "premium"), 967);
  assert.equal(monthlyPrice(enterprise, "premium", 30), 386.70);
});

test("Fair Trade Auto savings apply to the Sri Lanka base with extra users billed separately", () => {
  const plans = [starter, growth, enterprise];
  assert.deepEqual(plans.map(plan => fairTradeOfferCents(plan, "lk")), [1000, 2500, 3500]);
  assert.deepEqual(plans.map(plan => monthlyPrice(plan, "lk") - fairTradeOfferCents(plan, "lk") / 100), [15, 35, 65]);
  for (const plan of plans) {
    assert.equal(fairTradeOfferCents(plan, "international"), 0);
    assert.equal(fairTradeOfferCents(plan, "premium"), 0);
  }
  assert.equal(monthlyPrice(growth, "lk", 12) - fairTradeOfferCents(growth, "lk") / 100, 42);
});

test("the comparison retains quotas, separate service prices and unavailable features", () => {
  const rates = Object.fromEntries(usageItems.map(item => [item.id, item.rates]));
  assert.deepEqual(rates.estimates, [[50, 3], [100, 2], [200, 2]]);
  for (const id of ["jobs", "proforma", "taxInvoices"]) {
    assert.deepEqual(rates[id], [[50, 5], [100, 4], [200, 4]]);
  }
  const features = Object.fromEntries(includedFeatures);
  assert.deepEqual(features["Customer relationship management (CRM)"], [true, true, true]);
  assert.deepEqual(rates.procurement, [null, [600, 4], [1200, 3]]);
  assert.deepEqual(rates.goodsReceipts, [[200, 8], [600, 7], [1200, 6]]);
  assert.deepEqual(rates.profitLoss, [null, [0, 5000], [0, 9000]]);
  assert.deepEqual(rates.vehicleVerification, [[0, 150], [0, 150], [0, 150]]);
});


test("the Sri Lanka inspection centre offer includes a fully discounted two-role subscription", () => {
  const offer = inspectionCentreOffer("LK", inspectionCentreBusinessType);
  assert.equal(offer.monthlyBaseCents, 2000);
  assert.equal(offer.monthlyDiscountCents, 2000);
  assert.equal(offer.monthlyBaseCents - offer.monthlyDiscountCents, 0);
  assert.equal(offer.includedTeamSize, 2);
  assert.deepEqual(offer.roles, ["Admin Plus", "Technician"]);
  assert.equal(inspectionCentreOffer("LK", "Independent workshop"), null);
  assert.equal(inspectionCentreOffer("GB", inspectionCentreBusinessType), null);
  assert.equal(inspectionCentreOffer("", inspectionCentreBusinessType), null);
  assert.deepEqual(Object.keys(subscriptionPlans), ["starter", "growth", "enterprise"]);
});
