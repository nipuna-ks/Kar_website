import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { copyrightNotice, withCopyrightNotice } from "../src/data/copyright-notices.js";

const english = JSON.parse(readFileSync(new URL("../src/data/terms-document.json", import.meta.url), "utf8"));
const sinhala = JSON.parse(readFileSync(new URL("../src/data/terms-document.si.json", import.meta.url), "utf8"));

test("Sri Lanka's copyright notice is included once between clauses 15.17 and 15.18 in English and Sinhala", () => {
  for (const [sections, language] of [[english, "en"], [sinhala, "si"]]) {
    const result = withCopyrightNotice(sections, "LK", language);
    const notices = result.filter(section => section.startsWith("15.17A "));
    assert.equal(notices.length, 1);
    const index = result.indexOf(notices[0]);
    assert.match(result[index - 1], /15\.17 /);
    assert.match(result[index + 1], /^15\.18 /);
    assert.match(notices[0], /6\(2\)/);
    assert.match(notices[0], /6\(1\)\(a\)/);
  }
});

test("the country selects its national notice, EU rule or an international fallback", () => {
  assert.match(copyrightNotice("GB"), /United Kingdom.*Copyright, Designs and Patents Act 1988/);
  assert.match(copyrightNotice("US"), /United States.*17 U\.S\.C\. § 102\(a\)/);
  assert.match(copyrightNotice("DE"), /Germany.*Urheberrechtsgesetz/);
  assert.match(copyrightNotice("IT"), /Italy.*Directive 2009\/24\/EC/);
  assert.match(copyrightNotice("BR"), /Brazil.*Where the Berne Convention applies/);
  assert.doesNotMatch(copyrightNotice("XX"), / — |Sri Lanka/);
});
