# Website security review

The public website serves an exact allowlist of generated pages and referenced assets through a Worker. Source files, source maps, server code, repository metadata and configuration paths receive a 404. The browser bundle, stylesheets and public images remain downloadable. The public Worker accepts GET and HEAD for website content and rejects other methods. Contact and subscription enquiry details are handed to the visitor’s email application when they select the draft action.

The cookie dialog offers an optional choice independent of the Privacy Statement and Terms and Conditions, which remain accessible. An explicit opt-in lasts up to 400 days from the choice. Ordinary visits do not extend it. A theme override persists in an optional cookie only after opt-in and expires at the next scheduled switch. Declining or withdrawing deletes optional cookies. Browser session storage records that a choice has been made in the current tab, without treating the marker as consent, and briefly supports mobile menu navigation. If the browser blocks storage, the choice remains effective for the open page. Legacy bundled acknowledgements do not authorize the current optional cookies.

The entry script is pinned by a SHA-384 Content Security Policy hash. Script and stylesheet tags use subresource integrity metadata. Responses restrict framing, referrers, browser permissions and cross-origin document or resource use. The hosting provider may apply additional controls and process its own logs.

Account and signup forwarding use approved HTTPS destinations in `account-links.json`. The Worker limits email signup submissions to the configured origin on subscription pages. The account backend owns authenticated checkout, provider payment verification and access to company setup. Keep OAuth and provider secrets on the backend.

## Abuse controls

Public pages open directly. The manual slider, access challenges, checkpoint grants and access-session cookies have been removed. Privacy and terms pages are directly accessible. The Worker still applies security headers and rejects oversized request targets.

The homepage has three API decoy hints in an HTML comment. Each points to an inert same-origin route that returns 404 for every method. These routes have no access to account, subscription, or payment handlers. The Worker records a coalesced sighting at most once per route per minute per running instance, with 14 reusable daily slots per route. The counts exclude request bodies, query strings, IP addresses, cookies, and credentials. Sightings can include security scanners or other curious visitors and do not trigger automatic blocks.

The legacy checkout URL redirects to signup. The production portal must enforce account and payment checks before initiating an actual checkout. The D1 binding supports aggregate decoy telemetry. Historical access-gate migrations remain in the migration history.

No site-wide CAPTCHA or human-verification gate is active. Apply appropriate server-side abuse controls to the account, payment and recovery services when connecting them. Keep provider secrets on the backend.

The review is not a penetration test or a guarantee against unknown vulnerabilities. Production account and checkout destinations still need to be configured. Reassess permissions, abuse protection, request validation and privacy notices when connecting those APIs.

Run `npm run check` for the production build, Worker, recovery and preference-cookie tests, and link validation. Run `npm audit` to check the locked dependency tree. The Website verification covers the public content and its Worker. Live recovery delivery, hosting-provider operations, account access controls and GDPR or ISO/IEC 27001 evidence require separate verification.
