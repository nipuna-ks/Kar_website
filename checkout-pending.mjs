const ttlMs=24*60*60*1000;
const records=new Map();

function prune() {
  const now=Date.now();
  for (const [email,row] of records) if (now-row.updatedAt>ttlMs) records.delete(email);
}

export function rememberPendingCheckout(email,data) {
  const key=String(email||'').trim().toLowerCase();
  if (!key) return;
  prune();
  const existing=records.get(key)||{};
  records.set(key,{
    ...existing,
    owner:data.owner,
    plan:data.plan,
    users:data.users,
    country:data.country,
    code:typeof data.code==='string'?data.code:'',
    quoteId:data.quoteId,
    monthlyTotal:Number(data.monthlyTotal)||0,
    subscribed:false,
    vendorProvisioned:false,
    updatedAt:Date.now()
  });
}

export function pendingCheckout(email) {
  prune();
  const key=String(email||'').trim().toLowerCase();
  return records.get(key)||null;
}

export function markCheckoutSubscribed(email) {
  const row=pendingCheckout(email);
  if (!row) return;
  row.subscribed=true;
  row.updatedAt=Date.now();
  records.set(String(email).trim().toLowerCase(),row);
}

export function markVendorProvisioned(email) {
  const row=pendingCheckout(email);
  if (!row) return;
  row.vendorProvisioned=true;
  row.updatedAt=Date.now();
  records.set(String(email).trim().toLowerCase(),row);
}