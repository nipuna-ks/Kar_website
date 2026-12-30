import assert from "node:assert/strict";
import test from "node:test";
import {
  choosePreferenceCookies,
  clearLegacyPreferences,
  preferenceCookiesAllowed,
  readThemeCookie,
  rememberThemeCookie,
} from "../src/preference-cookies.js";

const choiceName = "__Host-karstation-preferences";
const themeName = "__Host-karstation-theme";

function setBrowserGlobal(context, name, value) {
  const original = Object.getOwnPropertyDescriptor(globalThis, name);
  Object.defineProperty(globalThis, name, { value, configurable: true });
  context.after(() => {
    if (original) Object.defineProperty(globalThis, name, original);
    else Reflect.deleteProperty(globalThis, name);
  });
}

function browserState(context, initialCookies = []) {
  const cookies = new Map(initialCookies);
  const writes = [];
  setBrowserGlobal(context, "document", {
    get cookie() {
      return [...cookies].map(([name, value]) => `${name}=${value}`).join("; ");
    },
    set cookie(serialized) {
      writes.push(serialized);
      const [entry] = serialized.split("; ");
      const [name, value] = entry.split("=");
      if (serialized.includes("Max-Age=0;")) cookies.delete(name);
      else cookies.set(name, value);
    },
  });
  const storage = new Map([
    ["karstation-privacy-notice-v3", "reviewed"],
    ["karstation-theme-override", "obsolete"],
  ]);
  setBrowserGlobal(context, "sessionStorage", { removeItem: name => storage.delete(name) });
  return { cookies, writes, storage };
}

test("theme persistence requires explicit opt-in and repeat visits do not renew it", (context) => {
  const { writes, cookies } = browserState(context);
  const override = { theme: "light", expires: 120_000 };
  rememberThemeCookie(override, 0);
  assert.equal(writes.length, 0);
  assert.equal(readThemeCookie(), null);

  choosePreferenceCookies(true);
  assert.match(writes[0], /Max-Age=34560000; Secure; SameSite=Lax$/);
  rememberThemeCookie(override, 0);
  assert.deepEqual(readThemeCookie(), override);
  clearLegacyPreferences();
  assert.equal(writes.length, 2);

  choosePreferenceCookies(false);
  assert.equal(cookies.size, 0);
  assert.equal(preferenceCookiesAllowed(), false);
});

test("legacy acknowledgement does not carry over as consent", (context) => {
  const { cookies, storage } = browserState(context, [
    [choiceName, "v1-reviewed"],
    [themeName, "dark.120000"],
  ]);
  assert.equal(readThemeCookie(), null);
  clearLegacyPreferences();
  assert.equal(cookies.size, 0);
  assert.equal(storage.size, 0);
});

test("preference operations work when browser storage is blocked", (context) => {
  setBrowserGlobal(context, "document", {
    get cookie() { throw new Error("Cookie storage blocked"); },
    set cookie(_value) { throw new Error("Cookie storage blocked"); },
  });
  setBrowserGlobal(context, "sessionStorage", {
    removeItem() { throw new Error("Session storage blocked"); },
  });
  assert.doesNotThrow(() => clearLegacyPreferences());
  assert.doesNotThrow(() => choosePreferenceCookies(true));
  assert.doesNotThrow(() => choosePreferenceCookies(false));
  assert.equal(preferenceCookiesAllowed(), false);
});
