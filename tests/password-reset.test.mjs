import assert from "node:assert/strict";
import test from "node:test";
import {
  confirmPasswordReset,
  requestPasswordReset,
  verifyResetCode,
} from "../src/password-reset.js";

test("requests each supported channel without passing a delivery destination or sender", async (context) => {
  const fetch = context.mock.method(globalThis, "fetch", async () =>
    Response.json({ challengeId: "challenge" }, { status: 202 }));

  for (const channel of ["whatsapp", "email", "sms"]) {
    assert.deepEqual(await requestPasswordReset("person@example.com", channel),
      { status: "ok", data: { challengeId: "challenge" } });
    const [url, options] = fetch.mock.calls.at(-1).arguments;
    assert.equal(url, "/api/auth/password-reset/request");
    assert.equal(options.method, "POST");
    assert.equal(options.redirect, "error");
    assert.deepEqual(JSON.parse(options.body), { email: "person@example.com", channel });
  }

  for (const channel of ["", "voice", "constructor"]) {
    assert.throws(() => requestPasswordReset("person@example.com", channel), TypeError);
  }
  assert.equal(fetch.mock.callCount(), 3);
});

test("preserves leading zeroes in the OTP and requires a separate grant to change the password", async (context) => {
  const fetch = context.mock.method(globalThis, "fetch", async () =>
    Response.json({ resetGrant: "grant" }));
  assert.deepEqual(await verifyResetCode("challenge", "012345"),
    { status: "ok", data: { resetGrant: "grant" } });
  const [verifyUrl, verifyOptions] = fetch.mock.calls[0].arguments;
  assert.equal(verifyUrl, "/api/auth/password-reset/verify");
  assert.deepEqual(JSON.parse(verifyOptions.body), { challengeId: "challenge", code: "012345" });

  fetch.mock.mockImplementation(async () => new Response(null, { status: 204 }));
  assert.deepEqual(await confirmPasswordReset("grant", "example-password"),
    { status: "ok", data: null });
  const [confirmUrl, confirmOptions] = fetch.mock.calls[1].arguments;
  assert.equal(confirmUrl, "/api/auth/password-reset/confirm");
  assert.deepEqual(JSON.parse(confirmOptions.body), { resetGrant: "grant", password: "example-password" });
});

test("reports wrong codes, expired challenges and throttling without trusting API response copy", async (context) => {
  const fetch = context.mock.method(globalThis, "fetch");
  for (const [status, expected] of [[400, "invalid-code"], [410, "expired"], [429, "rate-limited"], [503, "unavailable"]]) {
    fetch.mock.mockImplementation(async () => new Response(null, { status }));
    assert.deepEqual(await verifyResetCode("challenge", "012345"), { status: expected });
  }
});

test("requires the expected opaque value before accepting a challenge or a grant", async (context) => {
  const fetch = context.mock.method(globalThis, "fetch");

  fetch.mock.mockImplementation(async () => new Response("<p>Gateway message</p>", { status: 202 }));
  assert.deepEqual(await requestPasswordReset("person@example.com", "email"), { status: "unavailable" });

  fetch.mock.mockImplementation(async () => Response.json({ resetGrant: "   " }));
  assert.deepEqual(await verifyResetCode("challenge", "012345"), { status: "unavailable" });

  fetch.mock.mockImplementation(async () => Response.json({ resetGrant: "grant", extra: "ignored" }));
  assert.deepEqual(await verifyResetCode("challenge", "012345"),
    { status: "ok", data: { resetGrant: "grant" } });
});

test("aborts slow response bodies and reports a retryable timeout", async (context) => {
  context.mock.timers.enable({ apis: ["setTimeout"] });
  context.mock.method(globalThis, "fetch", async (_url, { signal }) => ({
    status: 200,
    json() {
      return new Promise((_resolve, reject) => {
        signal.addEventListener("abort", () => reject(signal.reason), { once: true });
      });
    },
  }));

  const verification = verifyResetCode("challenge", "012345");
  await Promise.resolve();
  context.mock.timers.tick(15_000);
  assert.deepEqual(await verification, { status: "timeout" });
});
