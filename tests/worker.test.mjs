import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import test from "node:test";

const source = await readFile(
  new URL("../dist/server/index.js", import.meta.url),
);
const { default: worker } = await import(
  `data:text/javascript;base64,${source.toString("base64")}`
);
const origin = "https://karstation.example";

function request(path, options) {
  return worker.fetch(new Request(origin + path, options));
}

test("the login card and its mobile trigger stay out of the subscription flow", async () => {
  for (const path of ["/pricing/", "/account/signup/", "/start.html?plan=growth"]) {
    const response = await request(path);
    assert.equal(response.status, 200);
    const markup = await response.text();
    assert.match(markup, /class="body-split subscription-layout"/);
    assert.doesNotMatch(markup, /account-mobile-link|id="account-login"/);
  }

  const home = await (await request("/")).text();
  assert.match(home, /aria-controls="account-login"/);
  assert.match(home, /id="account-login"/);
  assert.match(home, /Sign in with credentials/);
  assert.doesNotMatch(home, /Get sign-in help/);
});

test("desktop and mobile navigation identify the active subscription section", async () => {
  for (const [path, current] of [
    ["/pricing/", "page"],
    ["/account/signup/", "location"],
    ["/start.html?plan=growth", "location"],
  ]) {
    const markup = await (await request(path)).text();
    const highlightedLinks = [...markup.matchAll(/<a[^>]*href="\/pricing\/"[^>]*aria-current="([^"]+)"[^>]*>/g)];
    assert.deepEqual(highlightedLinks.map(link => link[1]), [current, current], path);
  }
});

test("homepage service hints are HTML comments and each hinted URL is inert", async () => {
  const home = await (await request("/")).text();
  const hints = home.match(/<!-- Service catalogue: ([^<]+) -->/);
  assert.ok(hints);
  const urls = hints[1].split(" ");
  assert.equal(urls.length, 3);
  for (const path of urls) {
    assert.ok(path.startsWith("/"));
    assert.doesNotMatch(home.replace(hints[0], ""), new RegExp(path));
    const response = await request(path);
    assert.equal(response.status, 404);
    assert.equal(await response.text(), "Not found\n");
  }
});

test("public pages and responsive assets are served with security headers", async () => {
  for (const path of [
    "/",
    "/features/",
    "/value",
    "/pricing/",
    "/contact/",
    "/assets/home-karstation-racing-480.webp",
    "/assets/noto-sans-sinhala.woff2",
  ]) {
    const response = request(path);
    assert.equal(response.status, 200, path);
    assert.equal(response.headers.get("x-frame-options"), "DENY");
    assert.equal(response.headers.get("x-content-type-options"), "nosniff");
    assert.equal(response.headers.get("cross-origin-opener-policy"), "same-origin");
    assert.equal(response.headers.get("cross-origin-embedder-policy"), "require-corp");
    assert.equal(response.headers.get("x-permitted-cross-domain-policies"), "none");
    assert.match(
      response.headers.get("content-security-policy"),
      /frame-ancestors 'none'/,
    );
    assert.match(
      response.headers.get("strict-transport-security"),
      /max-age=31536000/,
    );
  }
  const contact = await request("/contact/").text();
  assert.match(contact, /Customer service/);
  assert.match(contact, /contact-message-panel/);
  assert.doesNotMatch(contact, /<form\b|walkthrough|\bdemo\b/i);
});

test("conditional GET and HEAD preserve headers without a response body", async () => {
  const path = "/assets/home-karstation-racing-480.webp";
  const etag = request(path).headers.get("etag");
  assert.match(etag, /^W\//);
  for (const value of [etag, etag.slice(2), `"different", ${etag}`, "*"]) {
    const response = request(path, { headers: { "If-None-Match": value } });
    assert.equal(response.status, 304);
    assert.equal(await response.text(), "");
  }
  assert.equal(
    request(path, { headers: { "If-None-Match": '"stale"' } }).status,
    200,
  );
  assert.equal(await request(path, { method: "HEAD" }).text(), "");
});

test("private paths, unused assets and unsupported methods are rejected", () => {
  for (const path of [
    "/.git/config",
    "/server/index.js",
    "/src/App.jsx",
    "/worker/index.js",
    "/.vite/manifest.json",
    "/.openai/hosting.json",
    "/package-lock.json",
    "/subscriptions.json",
    "/account-links.json",
    "/_headers",
    "/assets/feature-inventory.webp",
    "/assets/..%2f..%2fserver/index.js",
  ]) {
    const response = request(path);
    assert.equal(response.status, 404, path);
    assert.equal(response.headers.get("cache-control"), "no-store");
  }
  const response = request("/contact/", { method: "POST" });
  assert.equal(response.status, 405);
  assert.equal(response.headers.get("allow"), "GET, HEAD");
});

test("query strings and forged cookies do not change public authorization or redirects", async () => {
  const response = request("/?redirect=https://example.org&plan=enterprise", {
    headers: { Cookie: "role=admin; plan=enterprise" },
  });
  assert.equal(response.status, 200);
  assert.equal(response.headers.get("location"), null);
  assert.equal(await response.text(), await request("/").text());
});

test("all marketing routes retain their prerendered content and React entrypoint", async () => {
  const routes = JSON.parse(
    await readFile(new URL("../content-inventory.json", import.meta.url)),
  );
  for (const { path } of routes) {
    const response = request(path);
    assert.equal(response.status, 200, path);
    const html = await response.text();
    assert.match(html, /<div id="root">/);
    assert.match(
      html,
      /<script type="module" src="\/assets\/index-[^\"]+\.js" integrity="sha384-[A-Za-z0-9+/=]+"><\/script>/,
    );
    assert.match(html, /<main id="main"[^>]*>/);
    assert.match(html, /<html lang="en-GB">/);
    assert.match(html, /<h1[^>]*>[^<]*[A-Za-z]/, path);
    assert.doesNotMatch(html, /src="\/assets\/(site|conversion)\.js"/);
  }
  const html = await request("/").text();
  assert.match(html, /home-karstation-racing.webp/);
  assert.doesNotMatch(html, /<details[^>]*class="country-badge"|class="site-language"/);
  const cookieNotice = html.match(/<dialog[^>]*class="connection-dialog privacy-notice"[^>]*>[\s\S]*?<\/dialog>/)?.[0];
  assert.ok(cookieNotice);
  assert.doesNotMatch(cookieNotice, /cookie-language-button|<select\b/);
  assert.doesNotMatch(html, /mission-control-analytics.webp/);
});

 test("legal documents stay on site and responses never set application cookies", async () => {
 for (const path of ["/", "/privacy/", "/terms/", "/contact/", "/?redirect=https://evil.example", "/?next=//evil.example"]) {
  const response=request(path);
  assert.equal(response.status,200);
  assert.equal(response.headers.get("set-cookie"),null);
  assert.equal(response.headers.get("location"),null);
  assert.match(response.headers.get("permissions-policy"),/display-capture=\(\)/);
 }
 const html=await request("/").text();
 assert.match(html,/href="\/terms\/"/);
 assert.match(html,/href="\/privacy\/"/);
 assert.doesNotMatch(html,/href="https:\/\/www.karstation.com\/(privacy|terms)/);
 assert.match(await request("/terms/").text(),/Agreement and scope/);
 assert.match(await request("/privacy/").text(),/KARSTATION Privacy Statement/);
});


test("public script and stylesheet match their integrity digests and expose no source maps", async () => {
  const page = request("/");
  const policy = page.headers.get("content-security-policy");
  const html = await page.text();
  const script = html.match(/src="(\/assets\/[^"]+\.js)" integrity="([^"]+)"/);
  const styles = [...html.matchAll(/href="(\/assets\/[^"]+\.css)" integrity="([^"]+)"/g)];
  assert.ok(script);
  assert.ok(styles.length);
  assert.ok(policy.includes(`script-src '${script[2]}';`));
  for (const [, path, expected] of [script, ...styles]) {
    const asset = request(path);
    assert.equal(asset.status, 200);
    const bytes = Buffer.from(await asset.arrayBuffer());
    assert.equal(`sha384-${createHash("sha384").update(bytes).digest("base64")}`, expected);
    assert.doesNotMatch(bytes.toString("utf8"), /sourceMappingURL=/);
    assert.equal(request(path + ".map").status, 404);
  }
});

test("page country comes from trusted edge metadata and is never shared between visitors", async () => {
  function withCountry(code, method = "GET") {
    const req = new Request(origin + "/pricing/", { method, headers: { "CF-IPCountry": "US" } });
    Object.defineProperty(req, "cf", { value: { country: code } });
    return worker.fetch(req);
  }

  for (const code of ["LK", "GB"]) {
    const response = withCountry(code);
    assert.equal(response.headers.get("cache-control"), "private, no-store");
    assert.equal(response.headers.get("etag"), null);
    assert.match(await response.text(), new RegExp(`name="karstation-country" content="${code}"`));
  }
  for (const code of [undefined, "XX", "T1", "invalid"]) {
    assert.match(await withCountry(code).text(), /name="karstation-country" content=""/);
  }
  for (const code of ["US", "CA", "AU", "NZ", "IE"]) {
    const html = await withCountry(code).text();
    assert.ok(html.includes(`<html lang="en-${code}">`));
    assert.doesNotMatch(html, /class="(?:country-badge|english-shortcut)|cookie-language-button/);
  }
  assert.equal(await withCountry("LK", "HEAD").text(), "");
});

test("VPN checks distinguish detected, verified and unavailable connections", async (t) => {
  const ip = "192.0.2.40";
  const environment = { IPINFO_TOKEN: "test-token" };
  const fetchMock = t.mock.method(globalThis, "fetch", async () =>
    Response.json({ geo: { country_code: "GB" }, anonymous: { is_vpn: true } })
  );
  function fromConnection(path) {
    return new Request(origin + path, { headers: { "CF-Connecting-IP": ip } });
  }

  const page = await worker.fetch(fromConnection("/pricing/"), environment);
  assert.match(await page.text(), /name="karstation-subscription-status" content="vpn"/);
  assert.equal(fetchMock.mock.calls[0].arguments[0], `https://api.ipinfo.io/lookup/${ip}`);

  fetchMock.mock.mockImplementation(async () =>
    Response.json({ geo: { country_code: "US" }, anonymous: { is_vpn: false } })
  );
  assert.match(await (await worker.fetch(fromConnection("/pricing/"), environment)).text(),
    /name="karstation-country" content="US"/);
  assert.match(await (await worker.fetch(fromConnection("/start.html"), environment)).text(),
    /name="karstation-subscription-status" content="verified"/);

  fetchMock.mock.mockImplementation(async () => new Response(null, { status: 429 }));
  assert.match(await (await worker.fetch(fromConnection("/start.html"), environment)).text(),
    /name="karstation-subscription-status" content="unavailable"/);
});

test("old checkout URLs return to account signup without preserving the payment query", async (t) => {
  const fetchMock = t.mock.method(globalThis, "fetch");
  const environment = { IPINFO_TOKEN: "test-token" };
  for (const method of ["GET", "HEAD"]) {
    const response = await worker.fetch(new Request(origin + "/checkout?plan=growth&paid=true", { method }), environment);
    assert.equal(response.status, 303);
    assert.equal(response.headers.get("location"), "/account/signup/?open=1");
    assert.equal(response.headers.get("cache-control"), "no-store");
    assert.equal(await response.text(), "");
  }
  assert.equal(fetchMock.mock.callCount(), 0);
});

test("unconfigured signup offers isolated demo credentials and no submission form", async () => {
  for (const path of ["/", "/pricing/", "/account/signup/", "/start.html?paid=true"]) {
    const response = await request(path);
    assert.match(response.headers.get("content-security-policy"), /form-action 'none'/);
    const html = await response.text();
    assert.match(html, /<dialog[^>]+subscription-signup/);
    for (const [dialog] of html.matchAll(/<dialog[^>]+subscription-signup[^>]*>[\s\S]*?<\/dialog>/g)) {
      assert.match(dialog, /Demo mode/);
      assert.match(dialog, /Continue with Google \(demo\)/);
      assert.match(dialog, /Use sample credentials/);
      assert.doesNotMatch(dialog, /<form|type="submit"/);
    }
    assert.match(html, /<button[^>]*aria-haspopup="dialog"[^>]*>Sign Up<\/button>/);
    assert.doesNotMatch(html, /View signup options|Ask about subscribing|Compare features and usage limits/);
    if (path === "/" || path === "/pricing/") {
      const buttons = [...html.matchAll(/<button[^>]*aria-describedby="plan-heading-([^"]+)"[^>]*>Sign Up<\/button>/g)];
      assert.deepEqual(buttons.map((match) => match[1]), ["starter", "growth", "enterprise"]);
      assert.equal([...html.matchAll(/<button[^>]*>Sign Up<\/button>/g)].length, 3);
    }
    if (path === "/" || path === "/pricing/") {
      assert.match(html, /href="\/terms\/\?section=usage#usage-allowances"/);
      assert.doesNotMatch(html, /id="usage-allowances"|pricing-usage-table|per extra user \/ month/);
    }
    assert.doesNotMatch(html, /Create your account, choose a plan and pay securely/);
    assert.doesNotMatch(html, /Choose a plan after signup|Company setup opens after|Online signup is currently unavailable|for help subscribing/);
    assert.doesNotMatch(html, /<(?:label|legend)[^>]*>(?:Business name|Business type|Team size)|discount-code-|href="\/checkout|<input[^>]+name="card/);
  }
});

test("configured signup form origin is applied to homepage and pricing only where signup is offered", async () => {
  const fixture = source.toString().replace('const signupOrigin = "";', 'const signupOrigin = "https://karstation.com";');
  const { default: configuredWorker } = await import(
    `data:text/javascript;base64,${Buffer.from(fixture).toString("base64")}`
  );
  for (const path of ["/", "/pricing/", "/account/signup/"]) {
    const result = configuredWorker.fetch(new Request(origin + path));
    assert.match(result.headers.get("content-security-policy"), /form-action https:\/\/karstation\.com;/);
  }
  const contact = configuredWorker.fetch(new Request(origin + "/contact/"));
  assert.match(contact.headers.get("content-security-policy"), /form-action 'none';/);
});


test("usage limits and charges are published in the Terms schedule with the revised clauses", async () => {
  const html = await request("/terms/?section=usage").text();
  assert.match(html, /Version 4\.4/);
  assert.match(html, /id="usage-allowances"/);
  assert.match(html, /Users included<\/th><td>1<\/td><td>10<\/td><td>20<\/td>/);
  assert.match(html, /HRM and monthly payroll<\/th><td>1 user included<\/td><td>10 users included<\/td><td>20 users included<\/td>/);
  assert.match(html, /Customer relationship management \(CRM\)<\/th><td>Included<\/td><td>Included<\/td><td>Included<\/td>/);
  assert.match(html, /Sri Lanka<\/th><td>USD 15\.00<\/td><td>USD 3\.50<\/td><td>USD 2\.17<\/td>/);
  assert.match(html, /7\.7 Discounts and offers/);
  assert.match(html, /15\.8A AI-assisted reverse engineering and product development/);
  assert.match(html, /any new or existing product or service/);
  assert.match(html, /whether or not they compete with KARSTATION/);
  assert.match(html, /ChatGPT, another AI service/);
  assert.match(html, /15\.8B AI-generated interpretation and legal advice/);
  assert.match(html, /seek independent advice from a qualified legal adviser/);
  assert.match(html, /15\.19 AI services and other intermediaries/);
  assert.match(html, /15\.22 Subscriber reporting/);
  assert.match(html, /20\.6 Billing changes and notice/);
});


test("signup offers a required Terms checkbox and popup before account creation", async () => {
  for (const path of ["/", "/pricing/", "/account/signup/"]) {
    const html = await request(path).text();
    for (const [dialog] of html.matchAll(/<dialog[^>]+subscription-signup[^>]*>[\s\S]*?<\/dialog>/g)) {
      assert.match(dialog, /<input(?=[^>]+type="checkbox")(?=[^>]+name="termsAccepted")(?=[^>]+required="")[^>]*>/);
      assert.match(dialog, /aria-haspopup="dialog"[^>]+>Read the Terms and Conditions<\/button>/);
      assert.match(dialog, /<button[^>]+disabled=""[^>]*><svg[^>]+class="google-mark"/);
    }
    assert.match(html, /class="connection-dialog signup-terms-dialog"/);
  }
  const login = await request("/account/login/").text();
  assert.doesNotMatch(login, /name="termsAccepted"/);
});


test("both legal documents always link to the authoritative original English version", async () => {
  for (const path of ["/terms/", "/privacy/"]) {
    const html = await request(path).text();
    assert.ok(html.includes(`href="${path}?documentLanguage=en">original English version</a>`));
    assert.match(html, / is the authoritative document\./);
    assert.match(html, /class="terms-text"/);
  }
});

test("vehicle checks omit Sri Lanka's fitness certificate and retain the New Zealand CoF", async () => {
  const html = await request("/features/").text();
  assert.doesNotMatch(html, /Certificate of Fitness – LK/);
  assert.match(html, /Certificate of Fitness \(CoF\) – NZ/);
});
