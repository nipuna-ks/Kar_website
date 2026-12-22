const storageKey='karstation-subscription-checkout';
const paycorpUrlKey='karstation-paycorp-checkout-url';

export function saveCheckoutSession(data) {
  try { sessionStorage.setItem(storageKey,JSON.stringify(data)); } catch { /* ignore */ }
}

export function readCheckoutSession() {
  try {
    const raw=sessionStorage.getItem(storageKey);
    return raw?JSON.parse(raw):null;
  } catch { return null; }
}

export function clearCheckoutSession() {
  try { sessionStorage.removeItem(storageKey); } catch { /* ignore */ }
}

export function savePaycorpCheckoutUrl(url) {
  try { sessionStorage.setItem(paycorpUrlKey,String(url||'')); } catch { /* ignore */ }
}

export function readPaycorpCheckoutUrl() {
  try {
    const url=sessionStorage.getItem(paycorpUrlKey);
    return url && url.trim() ? url.trim() : '';
  } catch { return ''; }
}

export function clearPaycorpCheckoutUrl() {
  try { sessionStorage.removeItem(paycorpUrlKey); } catch { /* ignore */ }
}