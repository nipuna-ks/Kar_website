# KARSTATION React website

This package contains the standalone public website, React runtime, Node gateway, Cloudflare Worker, prebuilt assets, tests and country QA reports. It does not contain the original ChatGPT Sites repository or the KARSTATION platform services and database.

The vehicle and invoice examples now use the selected or detected country. See `EXAMPLE_DATA_SOURCES.md` for coverage and limitations. Subscription pricing remains in USD.

## Run locally

Use Node.js 22 or newer. No package download is needed for the included runtime.

```sh
node build.mjs
node --test tests/*.test.mjs
node generate-country-report.mjs
node server.mjs
```

Open `http://localhost:3000`. Without production configuration, account, quote and checkout operations remain unavailable. `dist/` contains the built interface. The server or Worker is required for API operations.

For local development with automatic rebuilds and browser refresh after edits, run:

```sh
npm run dev
```

This watches `src/`, `public/`, and `build.mjs`, copies changes into `dist/`, and restarts the Node server when server code changes. Use `npm start` or `npm run start:dev` when you do not need live reload.

## Country and language behavior

- The selector includes 249 ISO alpha-2 entries and the additional `XK` market. Country codes are validated on the server. Flags use Unicode regional indicators with country codes as a visible fallback. Actual flag appearance depends on device fonts.
- Cloudflare uses the platform-provided `request.cf.country`. Unknown codes are ignored. Node uses no location header by default. Only behind a trusted proxy that strips incoming `X-KARSTATION-COUNTRY` and sets its own value, set `KARSTATION_TRUST_COUNTRY_HEADER=true`.
- When edge location is unavailable, a browser locale region is a suggestion. Users can choose the billing country explicitly. That selection controls the price. No IP-derived country is treated as proof of residence.
- Language defaults use ICU/CLDR likely subtags with explicit multilingual preferences for selected markets. Users in every market can choose any supported language, including UK/US English. Explicit choices persist for the browser session. Country changes reset the automatic language choice.
- Sinhala and Tamil core checkout text is bundled. Other text falls back to English or existing Sinhala copy unless the optional Google Cloud Translation integration is configured. Machine translations cover the static public interface catalog, require review and may incur charges. Identity and account input is never sent to the translation API. The English consent text is also displayed.
- The optional translation endpoint only accepts a language and translates a fixed public catalog. Cache and per-instance rate limits are supplementary. Configure hosting-level rate limits, budgets and caching before public use. For production, prefer reviewed, pretranslated catalogs.

## Enable Google Translate

The language selector is connected to the Google Cloud Translation Basic API. In Google Cloud, enable the Cloud Translation API and billing for the project, create a separate API key restricted to that API, and set `KARSTATION_TRANSLATION_API_KEY` as a server or Worker secret. Never put the key in `src/` or `dist/`. Restart or redeploy after setting it. Confirm a non-English language translates in staging and check the billing and quota settings.

The reCAPTCHA public site key cannot be used as the translation key. Without the translation key, bundled Sinhala/Tamil core text and English fallback remain available. This is an API integration and requires configuration to activate live Google translations.

## Pricing reference

`src/pricing.mjs` holds amounts in integer USD cents. Starter, Growth and Enterprise have base monthly fees of $25, $60 and $100 and include 1, 10 and 20 users respectively. The corresponding verified Fair Trade Auto discounts are $10, $25 and $35. The reference eligibility is Sri Lanka only. The discount is deducted from the base before additional-user charges are added.

Additional monthly user rates for Starter, Growth and Enterprise are $15.00, $3.50 and $2.17 in Sri Lanka, $65.00, $13.00 and $9.67 in listed markets, and $35.00, $6.50 and $3.17 elsewhere. The listed-market schedule is in the source for calculation and is not published on the Terms page. Verification costs $0.15 per attempt, separately from the monthly amount. These values follow the previous QA reference and must be approved by the business before live billing.

The gateway checks the upstream quote against this schedule. The production API must independently calculate the same amounts and validate eligibility. Taxes, regional sales restrictions, refunds and payment settlement require an approved production policy. The gateway does not add unspecified taxes.

## Hosting and secrets

Copy the names in `.env.example` into the hosting platform's configuration and secret manager. Do not commit secret values. The included reCAPTCHA site key is public. Its associated Google Cloud project must authorize the actual hostname. Configure a restricted assessment API key as a server secret.

| Variable | Purpose |
| --- | --- |
| `KARSTATION_PUBLIC_ORIGIN` | Exact HTTPS website origin |
| `KARSTATION_API_ORIGIN` | Separate HTTPS production API origin |
| `KARSTATION_API_TOKEN` | Optional server-side service token |
| `KARSTATION_RECAPTCHA_API_KEY` | Restricted Google assessment API key |
| `KARSTATION_RECAPTCHA_MIN_SCORE` | Assessment threshold, default 0.5 |
| `KARSTATION_TRANSLATION_API_KEY` | Optional separate Cloud Translation API key |
| `KARSTATION_TRUST_COUNTRY_HEADER` | Node-only trusted-proxy opt-in, default false |
| `KARSTATION_TERMS_URL` and `KARSTATION_PRIVACY_URL` | Approved external legal document URLs |
| `KARSTATION_CHECKOUT_ORIGINS` | Comma-separated approved HTTPS payment origins |
| `KARSTATION_PAYMENT_SERVICE_URL` | QA/production payment API origin (Paycorp checkout), same as v199 `PAYMENT_SERVICE_URL` |
| `KARSTATION_WEBSITE_PAYMENT_KEY` | `X-Website-Payment-Key` for `/api/v1/payment-service/payments/website-checkout` |
| `KARSTATION_PAYMENT_SUCCESS_URL` | Optional fixed `https://…/account/payment-success/` return URL for the gateway |
| `KARSTATION_SUBSCRIPTION_CHECKOUT_VENDOR_ID` | Vendor id sent to the payment service when identity lookup is not used |
| `KARSTATION_PAYMENT_DEV_STUB` | `true` on localhost to simulate Paycorp when the payment API is offline |
| `KARSTATION_APP_ORIGIN` | Optional authenticated application origin |

For Node, run `node build.mjs` and `node server.mjs` behind HTTPS. Set `PORT` as needed. Environment files are not loaded automatically. The included Dockerfile builds and runs the same server.

For Cloudflare, run `node build.mjs`, then `node configure-domain.mjs` to create staging and production configuration for a domain you control. Deploy the staging configuration with Wrangler first. Set secrets with `wrangler secret put` for the matching configuration. Deploy the production configuration only after reviewing DNS bindings and integration results. The `chatgpt.site` address cannot be claimed by an independent Worker.

## Production API contract

The gateway calls the separate `KARSTATION_API_ORIGIN` over HTTPS. Responses must be JSON. Configure the real services to implement these routes.

| Route | Request | Successful response |
| --- | --- | --- |
| `POST /api/auth/login` | Email and password | Optional `redirectTo` and secure `__Host-karstation_session` cookie |
| `GET /api/auth/session` | Session cookie | `authenticated`, optional `displayName` and `appUrl` |
| `POST /api/auth/logout` | Empty object and session cookie | JSON acknowledgment after invalidation |
| `POST /api/auth/reset` | Email | JSON acknowledgment without disclosing account existence |
| `POST /api/subscriptions/quote` | `plan`, `users`, `country`, `code` | `quoteId`, `currency` of `USD`, `monthlyTotal`, `verificationFee` of 0.15, `codeValid`, `discountApplied` |
| `POST /api/subscriptions/checkout` | Quote ID, selection, owner details, identity consent and terms acceptance | `checkoutUrl` on an approved payment origin |

The owner object contains `firstName`, `lastName`, `email` and `nic`. The gateway verifies reCAPTCHA for login, reset and checkout. The backend must independently authenticate users, enforce rate limits, bind expiring quotes to the selection, verify discount eligibility, protect identity data, implement DRP verification and charge each authorized attempt exactly once. It must confirm payment server-side before provisioning. DRP availability outside Sri Lanka requires explicit integration and policy approval.

## QA

See `QA_REPORT.md`, `reports/country-pricing-matrix.csv` and `reports/local-examples.csv`. Run `node generate-example-report.mjs` to regenerate the example inventory. Tests use synthetic services and data in `tests/` only. They do not prove live geolocation, translations, payments or DRP integration. `node tests/browser-smoke.mjs` runs an optional Chromium smoke test where browser launch and local network access are available. Set `CHROME_PATH` if necessary.

React, React DOM and scheduler are distributed under the MIT license in `LICENSE-REACT.txt`.
