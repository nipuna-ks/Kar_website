import assert from "node:assert/strict";
import test from "node:test";
import { legalDocumentUrl, legalTranslationChunks, translateLegalSections } from "../src/legal-translation.js";

test("legal translation chunks preserve content and prefer sentence boundaries", () => {
  const sentence = "The Terms and Conditions apply to the use of the Platform.";
  const text = Array(150).fill(sentence).join(" ");
  const chunks = legalTranslationChunks(text);
  assert.ok(chunks.length > 1);
  assert.ok(chunks.every(chunk => chunk.length <= 1200 && chunk.endsWith(".")));
  assert.equal(chunks.join(" "), text);
});

test("legal document translation preserves sections and rejects a partial result", async () => {
  const { signal } = new AbortController();
  const texts = ["First clause.", "Second clause."];
  assert.deepEqual(await translateLegalSections(texts, async text => text.toUpperCase(), signal),
    ["FIRST CLAUSE.", "SECOND CLAUSE."]);
  assert.equal(await translateLegalSections(texts, async text => text === texts[0] ? "Translated." : "", signal), null);

  const aborted = AbortSignal.abort();
  await assert.rejects(translateLegalSections(texts, async () => assert.fail("translated after cancellation"), aborted));
});

test("legal links carry the chosen local language through new tabs and retain existing anchors", () => {
  assert.equal(legalDocumentUrl("/privacy/", "si"), "/privacy/?siteLanguage=si");
  assert.equal(legalDocumentUrl("/terms/?section=usage#usage-allowances", "zh-Hant"),
    "/terms/?section=usage&siteLanguage=zh-Hant#usage-allowances");
  assert.equal(legalDocumentUrl("/terms/", "en"), "/terms/");
  assert.equal(legalDocumentUrl("/terms/", "si&rogue=1"), "/terms/");
});
