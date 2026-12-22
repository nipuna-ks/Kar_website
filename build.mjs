import {cp, mkdir, rm, writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import {RECAPTCHA_SITE_KEY} from './src/recaptcha-config.mjs';
const root=path.dirname(fileURLToPath(import.meta.url));
const dist=path.join(root,'dist');
// The build owns only this directory.
await rm(dist,{recursive:true,force:true});
await mkdir(path.join(dist,'assets'),{recursive:true});
for (const file of ['entry.mjs','homepage.mjs','content.mjs','countries.mjs','pricing.mjs','locales.mjs','locale-ui.mjs','messages.mjs','bundled-translations.mjs','market-examples-data.mjs','additional-plates.mjs','local-examples.mjs','react-vendor.mjs','recaptcha-config.mjs','recaptcha-client.mjs','subscription-checkout-session.mjs','subscription-post-payment.mjs','dev-reload-client.mjs','styles.css','forms.css'])
  await cp(path.join(root,'src',file),path.join(dist,'assets',file));
await cp(path.join(root,'public'),path.join(dist,'assets'),{recursive:true});
await cp(path.join(root,'LICENSE-REACT.txt'),path.join(dist,'assets','LICENSE-REACT.txt'));
await writeFile(path.join(dist,'index.html'),`<!doctype html>
<html lang="en-GB" data-theme="light">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="description" content="KARSTATION connects automotive businesses, teams and customers through a vehicle-centred workflow.">
<title>KARSTATION | Automotive Business Automation</title>
<link rel="icon" href="/assets/karstation-wordmark.png">
<link rel="stylesheet" href="/assets/styles.css">
<link rel="stylesheet" href="/assets/forms.css">
<script src="https://www.google.com/recaptcha/enterprise.js?render=${RECAPTCHA_SITE_KEY}" async defer></script>
<script type="module" src="/assets/entry.mjs"></script>
</head>
<body><div id="root"></div><noscript>KARSTATION requires JavaScript to display this website.</noscript></body>
</html>
`);
console.log('Production assets built in dist/');
