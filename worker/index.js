const securityHeaders = {
  'Content-Security-Policy': `${browserPolicy}; frame-ancestors 'none'`,
  'X-Frame-Options': 'DENY',
  'X-DNS-Prefetch-Control': 'off',
  'Cross-Origin-Opener-Policy': 'same-origin',
  'Cross-Origin-Embedder-Policy': 'require-corp',
  'Cross-Origin-Resource-Policy': 'same-origin',
  'Origin-Agent-Cluster': '?1',
  'X-Content-Type-Options': 'nosniff',
  'X-Permitted-Cross-Domain-Policies': 'none',
  'X-Robots-Tag': 'noindex, nofollow, noarchive, nosnippet, noimageindex',
  'Referrer-Policy': 'no-referrer',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=(), display-capture=(), browsing-topics=(), accelerometer=(), gyroscope=(), magnetometer=(), usb=(), serial=(), hid=(), bluetooth=(), midi=(), clipboard-read=(), clipboard-write=()',
  'Strict-Transport-Security': 'max-age=31536000',
};

function decode(content) {
  if (typeof Uint8Array.fromBase64 === 'function') return Uint8Array.fromBase64(content);
  const binary = atob(content);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < bytes.length; index++) bytes[index] = binary.charCodeAt(index);
  return bytes;
}


const maxRequestTargetLength = 4096;
const countryMeta = '<meta name="karstation-country" content="">';
const subscriptionStatusMeta = '<meta name="karstation-subscription-status" content="unchecked">';
const textDecoder = new TextDecoder();
const subscriptionPages = new Set(["/", "/pricing/", "/pricing", "/start.html", "/start", "/account/signup/", "/account/signup"]);
const decoyRoutes = new Map([
  ["/api/internal/connection-check", "connection-check"],
  ["/api/v1/integrations/status", "integration-status"],
  ["/.well-known/karstation-service", "service-discovery"],
]);
const decoyHints = `<!-- Service catalogue: ${[...decoyRoutes.keys()].join(" ")} -->`;
const decoyLastMinute = new Map();

async function recordDecoySighting(db, name, now) {
  const utcDay = Math.floor(now / 86_400_000);
  try {
    await db.prepare(`
      INSERT INTO api_decoy_daily (name, slot, day, sightings) VALUES (?, ?, ?, 1)
      ON CONFLICT(name, slot) DO UPDATE SET day = excluded.day,
        sightings = CASE WHEN api_decoy_daily.day = excluded.day THEN sightings + 1 ELSE 1 END
      WHERE excluded.day >= api_decoy_daily.day
    `).bind(name, utcDay % 14, utcDay).run();
  } catch {
    // A telemetry failure must never change the decoy's response.
  }
}

function respondToDecoy(request, name, db, ctx) {
  const now = Date.now();
  const minuteBucket = Math.floor(now / 60_000);
  if (db && ctx && decoyLastMinute.get(name) !== minuteBucket) {
    decoyLastMinute.set(name, minuteBucket);
    ctx.waitUntil(recordDecoySighting(db, name, now));
  }
  return error(request, 404, "Not found\n");
}

function validCountry(code) {
  return typeof code === "string" && /^[A-Z]{2}$/.test(code) && code !== "XX";
}

function countryFor(request) {
  const code = request.cf?.country;
  return validCountry(code) ? code : "";
}

function regionalEnglishLocale(country) {
  return englishMainCountries.has(country) ? `en-${country}` : '';
}

async function checkConnection(request, token) {
  const edgeCountry = countryFor(request);
  if (!token) return { country: edgeCountry, status: "unchecked" };

  const ip = request.headers.get("CF-Connecting-IP");
  if (!ip || !/^[0-9a-f.:]{3,45}$/i.test(ip)) return { country: edgeCountry, status: "unavailable" };

  try {
    const result = await fetch(`https://api.ipinfo.io/lookup/${encodeURIComponent(ip)}`, {
      headers: { Accept: "application/json", Authorization: `Bearer ${token}` },
      redirect: "error",
      signal: AbortSignal.timeout(2200),
    });
    if (result.ok) {
      const lookup = await result.json();
      const country = validCountry(lookup.geo?.country_code) ? lookup.geo.country_code : edgeCountry;
      if (lookup.anonymous?.is_vpn === true) return { country, status: "vpn" };
      if (lookup.anonymous?.is_vpn === false && country) return { country, status: "verified" };
    }
  } catch {
    // A provider failure must not be treated as a VPN detection or a verified connection.
  }

  return { country: edgeCountry, status: "unavailable" };
}

function pageBody(request, entry, country, connection) {
  if (request.method === "HEAD") return null;
  const body = decode(entry.content);
  const serveHints = entry.type.startsWith("text/html") && new URL(request.url).pathname === "/";
  if (!country && !connection && !serveHints) return body;

  let html = textDecoder.decode(body);
  if (serveHints) html = html.replace("</head>", `${decoyHints}</head>`);
  if (country) {
    const locale = regionalEnglishLocale(country);
    if (locale) html = html.replace('<html lang="en-GB">', `<html lang="${locale}">`);
    html = html.replace(countryMeta, `<meta name="karstation-country" content="${country}">`);
  }
  if (connection) {
    html = html.replace(subscriptionStatusMeta, `<meta name="karstation-subscription-status" content="${connection.status}">`);
  }
  return html;
}

function matchesValidator(header, etag) {
  return header?.split(',').some(value => {
    const tag = value.trim();
    return tag === '*' || tag.replace(/^W\//, '') === etag.slice(2);
  });
}

function serve(request, entry, connection) {
  const isPage = entry.type.startsWith('text/html');
  const country = isPage ? connection?.country || countryFor(request) : "";
  const headers = {
    ...securityHeaders,
    'Content-Type': entry.type,
    'Cache-Control': isPage ? 'private, no-store' : entry.asset ? 'public, max-age=3600' : 'no-cache',
  };
  if (isPage && signupOrigin && subscriptionPages.has(new URL(request.url).pathname)) {
    headers["Content-Security-Policy"] = headers["Content-Security-Policy"]
      .replace("form-action 'none'", `form-action ${signupOrigin}`);
  }
  if (!isPage) headers.ETag = entry.etag;
  if (!isPage && matchesValidator(request.headers.get('If-None-Match'), entry.etag)) {
    return new Response(null, { status: 304, headers });
  }
  return new Response(pageBody(request, entry, country, connection), { headers });
}

function error(request, status, message, extraHeaders) {
  return new Response(request.method === 'HEAD' ? null : message, {
    status,
    headers: {
      ...securityHeaders,
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'no-store',
      ...extraHeaders,
    },
  });
}

export default {
  fetch(request, env = {}, ctx) {
    const url = new URL(request.url);
    const path = url.pathname;
    if (path.length + url.search.length > maxRequestTargetLength) {
      return error(request, 414, "The request URL is too long\n");
    }
    const decoy = decoyRoutes.get(path);
    if (decoy) return respondToDecoy(request, decoy, env.DB, ctx);
    const entry = publicFiles.get(path);
    return serveRoute(request, env, url, entry);
  },
};

function serveRoute(request, env, url, entry) {
  const path = url.pathname;
  if (request.method !== "GET" && request.method !== "HEAD") {
    return error(request, 405, "This request method is not allowed\n", { Allow: "GET, HEAD" });
  }
  if (path === "/checkout") {
    return new Response(null, {
      status: 303,
      headers: { ...securityHeaders, Location: "/account/signup/?open=1", "Cache-Control": "no-store" },
    });
  }
  const token = env.IPINFO_TOKEN;
  if (entry) {
    if (request.method === "GET" && token && subscriptionPages.has(path)) {
      return checkConnection(request, token).then(connection => serve(request, entry, connection));
    }
    return serve(request, entry);
  }
  const headers = {
    ...securityHeaders,
    'Content-Type': notFound.type,
    'Cache-Control': 'no-store',
  };
  return new Response(pageBody(request, notFound, countryFor(request)), { status: 404, headers });
}
