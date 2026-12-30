import assert from "node:assert/strict";
import test from "node:test";
import { iCounterExample, sumStatement } from "../src/icounter-example.js";

test("iCounter uses the visitor's local currency and reconciles the illustrative totals", () => {
  for (const [country, currency] of Object.entries({
    LK: "LKR", GB: "GBP", US: "USD", AU: "AUD", DE: "EUR", BG: "EUR",
    CA: "CAD", JP: "JPY", IN: "INR", ZA: "ZAR", SV: "USD", CW: "XCG",
  })) {
    const example = iCounterExample(country);
    assert.equal(example.currency, currency);
    const income = sumStatement(example.income);
    assert.equal(example.profit, income - sumStatement(example.expenses));
    assert.equal(example.margin, example.profit / income);
  }
  assert.equal(iCounterExample("LK").profit, 710000);
  assert.notEqual(iCounterExample("GB").profit, iCounterExample("US").profit);
});
