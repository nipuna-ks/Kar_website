const url=process.argv[2]||'https://paycorp-cbc.prod.aws.paycorp.lk/webinterface/app/payment?reqid=test';
const r=await fetch(url);
const t=await r.text();
console.log('status',r.status,'len',t.length);
for (const m of t.matchAll(/(?:href|src)=["']([^"']+)["']/g)) {
  if (/css|style|script|logo/i.test(m[1])) console.log(m[1]);
}
for (const m of t.matchAll(/<script[^>]*src=["']([^"']+)["']/gi)) console.log('script',m[1]);
console.log('script tags', (t.match(/<script/gi)||[]).length);
console.log('---tail---');
console.log(t.slice(-1800));