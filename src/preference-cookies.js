const consentCookie = "__Host-karstation-preferences";
const themeCookie = "__Host-karstation-theme";
const consentLifetime = 400 * 24 * 60 * 60;
const allowedValue = "v2";

function readCookie(name) {
  const prefix = `${name}=`;
  try {
    return document.cookie.split(";").map(part => part.trim())
      .find(part => part.startsWith(prefix))?.slice(prefix.length) || "";
  } catch {
    return "";
  }
}

function writeCookie(name, value, duration) {
  try {
    document.cookie = `${name}=${value}; Path=/; Max-Age=${duration}; Secure; SameSite=Lax`;
  } catch {
    // Browsers can block first-party cookie storage.
  }
}

export function preferenceCookiesAllowed() {
  return readCookie(consentCookie) === allowedValue;
}

export function clearLegacyPreferences() {
  if (["v1", "v1-reviewed"].includes(readCookie(consentCookie))) {
    choosePreferenceCookies(false);
  }

  try {
    sessionStorage.removeItem("karstation-privacy-notice-v3");
    sessionStorage.removeItem("karstation-theme-override");
  } catch {
    // Old session entries do not enable the current preference cookies.
  }
}

export function choosePreferenceCookies(allowed) {
  if (!allowed) {
    writeCookie(consentCookie, "", 0);
    writeCookie(themeCookie, "", 0);
    return;
  }

  writeCookie(consentCookie, allowedValue, consentLifetime);
}

export function readThemeCookie() {
  if (!preferenceCookiesAllowed()) return null;
  const match = /^(light|dark)\.(\d+)$/.exec(readCookie(themeCookie));
  return match ? { theme: match[1], expires: Number(match[2]) } : null;
}

export function rememberThemeCookie(override, now) {
  if (!preferenceCookiesAllowed()) return;
  const seconds = Math.max(0, Math.floor((override.expires - now) / 1000));
  writeCookie(themeCookie, `${override.theme}.${override.expires}`, seconds);
}
