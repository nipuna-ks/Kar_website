# Deploy the KARSTATION website

This release includes the React and Vite source, a production Worker, public assets, D1 migrations, and tests. The Worker serves the website with response security headers. Deploy `dist/server/index.js` as a Worker. A static upload of `dist/` would skip those headers and routing rules.

## Prepare the Cloudflare account

Use a current Cloudflare Wrangler CLI, Node.js 22.13 or later, and Python 3.10 or later. Run the commands from the extracted release root. Use a dedicated Worker and D1 database for staging. Verify the active Cloudflare account before creating resources.

```sh
npx wrangler login
cp wrangler.example.jsonc wrangler.jsonc
npx wrangler d1 create karstation-site-security
```

Copy the returned database ID into the `database_id` field in `wrangler.jsonc`. If using an existing database, update both `database_name` and `database_id` and check its applied migration history first.

```sh
npx wrangler d1 migrations list karstation-site-security --remote
npx wrangler d1 migrations apply karstation-site-security --remote
npm ci
npm run check
npx wrangler deploy --dry-run
npx wrangler deploy
```

For a different database name, use that name in the migration commands. The included production Worker can also be deployed without rebuilding when its source and configuration are used as shipped. The D1 binding and migrations support optional aggregate decoy telemetry. Retain the existing migration history on an existing database. The optional connection lookup uses `IPINFO_TOKEN` as a Worker secret when enabled.

## Verify staging

1. Open the staging URL in a fresh browser. Confirm the home page, pricing and mobile menu open directly without a slider or access prompt.
2. Confirm the Privacy Statement, Terms and contact route open directly.
3. Confirm the account pages use the demo when live destinations are blank. Compare the subscription invoice and verify simulated payment success and decline.
4. Verify that private source and administration paths are inaccessible, and check application errors in Cloudflare. The bundled tests cover response policies and direct public access.

## Bind the approved KARSTATION hostname

Confirm which hostname will serve this website and record the current DNS and Worker routing for rollback. A Worker Custom Domain receives every path on its hostname. If that hostname also serves a production account portal or API, preserve that routing with a verified setup before switching traffic.

Add the approved hostname under the production Worker's **Settings → Domains & Routes**, or add a `routes` entry through Wrangler. For example, if `www.karstation.com` is the approved dedicated hostname:

```json
"workers_dev": false,
"routes": [{ "pattern": "www.karstation.com", "custom_domain": true }]
```

Apply the production D1 migrations to the production database and deploy with its config. Check HTTPS, direct page access, assets, navigation and existing account or API routes after cutover. Roll back to the previous Worker and hostname routing if validation fails.

## Connect production accounts and payments

The release includes the website and its demo subscription journey. The live account and payment services are deployment dependencies. Configure public signup and login destinations in `account-links.json` after the portal passes its integration tests. Configure identity and payment credentials in the relevant backend or Worker secret store. The portal owns user authentication, entitlement enforcement, hosted checkout, and verified payment callbacks.

For implementation details, see `docs/DEVELOPER_README.md` and `docs/SECURITY_REVIEW.md`.

- [Cloudflare Worker Custom Domains](https://developers.cloudflare.com/workers/configuration/routing/custom-domains/)
- [Cloudflare D1 migration commands](https://developers.cloudflare.com/d1/wrangler-commands/#d1-migrations-apply)
