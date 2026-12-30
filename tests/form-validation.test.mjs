import assert from "node:assert/strict";
import test from "node:test";
import { checkRequiredText, nationalPhonePattern } from "../src/form-validation.js";

test("national phone numbers require digits and permit common separators", () => {
  const pattern = new RegExp(`^(?:${nationalPhonePattern})$`, "v");
  for (const value of ["0771234567", "77 123 4567", "(077) 123-4567"]) {
    assert.match(value, pattern);
  }
  for (const value of ["abcd", "   ", "(1)-2", "+94771234567"]) {
    assert.doesNotMatch(value, pattern);
  }
});

test("whitespace-only required text fails and the error clears after correction", () => {
  let validationMessage;
  const field = {
    value: " \t ",
    matches: () => true,
    setCustomValidity(message) { validationMessage = message; },
  };
  checkRequiredText(field, "Enter more than spaces.");
  assert.equal(validationMessage, "Enter more than spaces.");
  field.value = "Example Workshop";
  checkRequiredText(field, "Enter more than spaces.");
  assert.equal(validationMessage, "");
});
