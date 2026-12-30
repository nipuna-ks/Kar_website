# KARSTATION website — React and Vite

## Run and build

Use Node.js 20.19+ (or 22.12+). Install pinned dependencies with `npm ci`.

- `npm run dev`: local Vite development server bound to loopback. To test from another device on a trusted network, explicitly pass `-- --host 0.0.0.0`.
- `npm run check`: fresh production build, automated tests, and link and metadata validation.
- `npm run build`: Vite production bundle, React prerendering for every route, and hardened Sites Worker packaging.
- `python validate.py`: links, metadata, headings, assets, and accessibility references.
- `npm test`: HTTP behavior, password recovery, and preference-cookie regression checks. Run after a production build.

`src/pages` contains the React page content. `src/components` provides the shared navigation, footer, login panel, regional pricing, and workflow tabs. `src/styles.css` contains layout refinements; `src/routes.json` preserves route metadata. Images are in `public/assets`.

Production HTML is prerendered and hydrated by React. Existing `.html` and directory routes are retained. The Sites Worker in `worker/index.js` serves only an explicit public route and asset allowlist, with security headers and conditional caching. Its generated entrypoint is `dist/server/index.js`.

The `dist` HTML and asset files can also be hosted statically. Configure equivalent response headers and ensure unknown paths return the supplied 404 page. Do not publicly serve the source tree or `dist/server`, and do not expose a Vite development server in production.

The country badge and regional pricing work with the generated static pages and assets. The browser estimates the country from its time zone and language preferences when hosting does not provide a country code. The flag artwork is bundled locally. No geolocation API, API key, or extra hosting configuration is required for these features.

## Website layout and typography

Use the shared spacing tokens in `src/styles.css` on public pages. Space is measured from the content pane so cards and type adapt when the sign-in rail takes part of the screen.

| Element | Standard |
| --- | --- |
| Page content | Maximum 70rem with equal 12–32px gutters. Keep introductory and long body copy within 68ch. |
| Vertical rhythm | Use the 4, 8, 12, 16, 24, 32 and 48px spacing scale. Related heading and copy use an 8px gap. Separate sections by 32–48px and related content groups by 24–32px. |
| Type hierarchy | Use the shared Arial stack with the bundled Noto Sans Sinhala font for Sinhala glyphs. Page headings are 32–60px, section headings 24–40px, card headings 18–22px and dialog headings 22px. Use 16px body copy, 14px supporting text and controls, and 12px eyebrows. Keep 1.6 body line height. Tables and price amounts use aligned numerals. |
| Cards and actions | Share grid gaps of 12–24px and card padding of 16–32px. Keep card copy grouped at the top and align the main actions at the bottom. |
| Forms | Keep labels and input fields close, give separate fields 16px of space and allow rows to stack on narrow screens. Reuse the 48px touch target. |

Use logical margins and padding for translated text. Check both themes and narrow screens first, then tablet and desktop widths. Wide data tables may scroll inside their own region.

## API integration pending

The public site hands subscription signup to the KARSTATION account portal. Configure these approved HTTPS destinations in `account-links.json` only after the complete backend journey passes acceptance tests:

- `signup` receives a URL-encoded POST with `email`, `password`, `confirmation`, `termsAccepted=yes` and `termsVersion`. Validate the exact allowed browser origin, enforce throttling, verify the email, check both passwords match, and hash passwords using the platform’s password policy. Accept at least 15–128 characters and check breached passwords on the server. Exclude credentials from logs. Set a new secure session and return a 303 to the authenticated plan selector after account verification.
- `signupGoogle` points to the first-party Google OAuth initiation route. Use verified provider identity, state, nonce and PKCE as applicable. On the first-party portal, require and record affirmative Terms acceptance for first-time Google users before provisioning an account. Then route authenticated users to the same plan selector.
- The email signup service must reject missing, false or stale Terms acceptance before account creation. Record the verified account identifier, accepted Terms version and server timestamp. A browser checkbox or an OAuth return alone is insufficient evidence for the server.
- The portal must compute the authoritative price and current market, apply only verified discounts, and show the applicable tax warning before creating a payment session. Collect card details on the payment provider’s hosted checkout.
- For paid orders, grant company setup only after the backend verifies a signed provider event for the matching authenticated account, order, currency and full amount. Handle repeat events idempotently and keep pending, failed or cancelled payments locked. Check the paid entitlement for each company setup page and write. A browser return URL is insufficient.

The marketing site shows signup fields only when an account destination is configured and offers sample-only screens when no signup method is configured. Preview signup at `/account/signup/?demo=1` and existing-account sign-in at `/account/login/?demo=1`. The demos keep state in memory and do not submit credentials, create payments or store setup details. The signup demo collects sample person and business details, displays the selected plan and user-count calculation through review and checkout, and finishes with a simulated payment receipt. Old checkout links take visitors back to signup. Keep provider secrets, account sessions and payment processing on the backend.

In the signup demo, the sample Fair Trade Auto code `FTADC26` is accepted for Sri Lanka plans. It applies the plan-specific monthly discount to the subscription fee (Starter USD 10, Growth USD 25, Enterprise USD 35); charges for users above the included allowance remain separate. This client-side demonstration is not a live entitlement. The account portal must verify the registrant’s Fair Trade Auto number and recalculate the discount server-side before creating a payment session.

The signup demo applies the Sri Lanka inspection centre offer only when the selected business type is Inspection and certification centre and its registration country is Sri Lanka. The USD 20.00 monthly price is fully discounted. The two included roles are Admin Plus and Technician. Eligible demo orders skip card entry. Before enabling the offer in live signup, verify company eligibility on the backend and activate the two-user entitlement through an idempotent zero-total order. Send only non-zero orders through the payment gateway.

The existing contact and legal links lead to the official KARSTATION pages. This publication does not modify www.karstation.com or the platform API.

## Password reset delivery by WhatsApp, email or SMS

Open `/account/reset/` from the sign-in card or account login page. The public build offers a customer-service link until password recovery is configured. Set `VITE_ENABLE_PASSWORD_RESET=true` at build time only after the backend, delivery providers and hosting routes are ready. Vite build settings are public and must contain no secrets.

| Same-origin endpoint | JSON request | Response |
| --- | --- | --- |
| `POST /api/auth/password-reset/request` | `{ "email": "person@example.com", "channel": "whatsapp" }` | Return `202 Accepted` with `{ "challengeId": "<opaque ID>" }` for each accepted request, including unknown accounts and accounts without an eligible verified contact for the selected channel. |
| `POST /api/auth/password-reset/verify` | `{ "challengeId": "<opaque ID>", "code": "012345" }` | Return `200 OK` with `{ "resetGrant": "<opaque grant>" }` on success. Return `400` for a wrong code and `410` for an expired challenge. |
| `POST /api/auth/password-reset/confirm` | `{ "resetGrant": "<opaque grant>", "password": "<new password>" }` | Return `204 No Content` on success, `410` for an unusable grant and `422` for a password policy failure. |
| Any endpoint | | Return `429` for throttling and `5xx` for service failures. |

Accept only `whatsapp`, `email` or `sms` as the channel. Use the submitted email to look up the account, then resolve the verified delivery contact server-side. Deliver WhatsApp and SMS codes to the verified mobile number, and email codes to the verified email address on record. The browser never submits a delivery destination. If the selected channel cannot deliver, let the user select another channel and make a new request.

Configure the WhatsApp integration to send from the KARSTATION Business account number `+447735896347` (`00447735896347`). Use the sender identifier associated with that number in the WhatsApp provider configuration. Keep provider credentials server-side. The sender is distinct from the recipient’s registered mobile number.

Use indistinguishable request responses for eligible and ineligible accounts, and keep delivery off the response path. Resend uses the selected channel. Each accepted resend or switch must issue a new challenge ID. Supersede prior active recovery codes for the account when issuing a replacement.

Generate codes using a cryptographically secure random source. Store only a protected verifier, bind it to the account, selected channel and verified destination, enforce a short expiry and cap attempts per challenge, account and IP. Apply server-side resend and request limits. Validate codes as six-character strings so leading zeroes survive. Verification consumes the code and issues a short-lived, single-use grant scoped to resetting that account’s password. Consume the grant atomically with the password update and revoke existing sessions. Invalidate recovery credentials if the associated verified contact changes. Use `Cache-Control: no-store` on recovery responses and exclude codes, grants, phone numbers and passwords from logs. The frontend password range is 12–128 characters and should match the backend policy.

The Sites Worker is currently read-only. Add backend routing for these three POST endpoints, or mount a same-origin reverse proxy on the deployment hosting the frontend. Add `connect-src 'self'` to the reset page CSP on that deployment and verify the routes before enabling submissions. If `account-links.json` supplies an external reset URL, the sign-in rail follows that destination.

## Subscription markets and VPN checks

The pricing table applies Sri Lanka rates to LK, premium rates to the listed European markets plus the US, Australia and New Zealand, and standard international rates elsewhere. Country detection on static hosting continues to use device settings when necessary. The account portal must determine the authoritative market at checkout.

With the optional `IPINFO_TOKEN` secret, the Worker checks the edge-provided visitor IP on subscription entry pages. A detected VPN or a failed configured lookup disables signup there. The account portal must enforce the same eligibility rules independently. Approve the provider and document IP processing before enabling the secret.

## Google Play listing

Set `googlePlay` in `app-store-links.json` to the verified KARSTATION listing URL and rebuild. The badge links to the verified listing when configured. Until then, it opens a KARSTATION search on Google Play.

## Contact enquiries

General enquiries prepare an email draft to info@karstation.com; customer service prepares a draft to support@karstation.com. Client-side required fields and length limits are applied. The user must send the draft from their email application; the website does not claim delivery. No enquiry is persisted or sent to a server by this implementation. For direct website delivery, replace prepareEmail in ContactPage.jsx with a server endpoint backed by an authenticated email provider, and add server validation, spam controls, and a real delivery response. Never put mail-provider credentials in the browser bundle.
