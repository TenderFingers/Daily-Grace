import worker, { signToken, readToken, sendDue, localParts, vapidJwt } from './index.js';
import assert from 'node:assert/strict';
const kvStore = new Map();
const SUBS = { async put(k, v) { kvStore.set(k, v); }, async get(k) { return kvStore.get(k) ?? null; }, async delete(k) { kvStore.delete(k); },
  async list({ prefix }) { return { keys: [...kvStore.keys()].filter(k => k.startsWith(prefix)).map(name => ({ name })), list_complete: true }; } };
const kp = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']);
const priv = JSON.stringify(await crypto.subtle.exportKey('jwk', kp.privateKey));
const pubRaw = new Uint8Array(await crypto.subtle.exportKey('raw', kp.publicKey));
const pubB64 = Buffer.from(pubRaw).toString('base64url');
const env = { TOKEN_SECRET: 'x'.repeat(32), STRIPE_SECRET_KEY: 'sk_test_x', STRIPE_PRICE_YEARLY: 'price_y', STRIPE_PRICE_MONTHLY: 'price_m',
  APP_URL: 'https://app.example/Daily-Grace/', ALLOWED_ORIGIN: 'https://app.example', FREE_CODES: 'Family2027, friend', FREE_CODE_DAYS: '30',
  VAPID_PRIVATE_JWK: priv, VAPID_PUBLIC_KEY: pubB64, VAPID_SUBJECT: 'mailto:a@b.c', SUBS };
const calls = [];
let stripeSession = null, pushStatus = 201;
globalThis.fetch = async (url, opts = {}) => {
  calls.push({ url: String(url), opts });
  if (String(url).startsWith('https://api.stripe.com/')) {
    if (opts.method === 'POST') return new Response(JSON.stringify({ url: 'https://checkout.stripe.com/c/pay/cs_test_1' }), { status: 200 });
    if (!stripeSession) return new Response(JSON.stringify({ error: { message: 'No such session' } }), { status: 404 });
    return new Response(JSON.stringify(stripeSession), { status: 200 });
  }
  return new Response(null, { status: pushStatus });
};
const call = (method, path, body) => worker.fetch(new Request('https://api.example' + path, { method, headers: { 'Content-Type': 'application/json', Origin: 'https://app.example' }, body: body ? JSON.stringify(body) : undefined }), env);
let r;

// checkout: yearly and monthly choose different prices; success url carries the session placeholder
r = await call('POST', '/checkout', { plan: 'yearly' }); assert.equal(r.status, 200);
let sent = new URLSearchParams(calls.at(-1).opts.body);
assert.equal(sent.get('line_items[0][price]'), 'price_y'); assert.equal(sent.get('mode'), 'subscription');
assert.equal(sent.get('success_url'), 'https://app.example/Daily-Grace/#unlock-{CHECKOUT_SESSION_ID}');
assert.equal(r.headers.get('Access-Control-Allow-Origin'), 'https://app.example');
await call('POST', '/checkout', { plan: 'monthly' }); assert.equal(new URLSearchParams(calls.at(-1).opts.body).get('line_items[0][price]'), 'price_m');
await call('POST', '/checkout', {}); assert.equal(new URLSearchParams(calls.at(-1).opts.body).get('line_items[0][price]'), 'price_y');
assert.equal(calls.at(-1).opts.headers.Authorization, 'Bearer sk_test_x');

// verify: unpaid refused, paid gives token that expires at period end
stripeSession = { id: 'cs_test_1', status: 'open', payment_status: 'unpaid', created: 1, subscription: null };
assert.equal((await call('GET', '/verify?session_id=cs_test_1')).status, 402);
assert.equal((await call('GET', '/verify?session_id=bad id')).status, 400);
const end = Math.floor(Date.now() / 1000) + 30 * 86400;
stripeSession = { id: 'cs_test_1', status: 'complete', payment_status: 'paid', created: 1, subscription: { status: 'active', current_period_end: end } };
r = await call('GET', '/verify?session_id=cs_test_1'); assert.equal(r.status, 200);
let v = await r.json(); assert.equal(v.exp, end * 1000);
let t = await readToken(env, v.token); assert.equal(t.kind, 'paid'); assert.equal(t.sid, 'cs_test_1');
assert.equal(await readToken(env, v.token.slice(0, -2) + 'AA'), null);
assert.equal(await readToken({ ...env, TOKEN_SECRET: 'y'.repeat(32) }, v.token), null);

// refresh: renews while active, refuses after cancel, rejects forged tokens
r = await call('POST', '/refresh', { token: v.token }); assert.equal(r.status, 200);
stripeSession.subscription.status = 'canceled';
assert.equal((await call('POST', '/refresh', { token: v.token })).status, 402);
assert.equal((await call('POST', '/refresh', { token: 'abc.def' })).status, 401);
const free = await (await call('POST', '/redeem', { code: 'family2027' })).json();
assert.equal((await call('POST', '/refresh', { token: free.token })).status, 401);

// free codes: case-insensitive, unknown refused, expiry from FREE_CODE_DAYS
assert.equal((await call('POST', '/redeem', { code: 'nope' })).status, 404);
const ft = await readToken(env, free.token); assert.equal(ft.kind, 'free');
assert.ok(Math.abs(ft.exp - (Date.now() + 30 * 86400000)) < 5000);

// subscribe validation
const sub = { endpoint: 'https://push.example/abc', keys: {} };
assert.equal((await call('POST', '/subscribe', { subscription: { endpoint: 'http://x' }, time: '07:00', tz: 'America/New_York' })).status, 400);
assert.equal((await call('POST', '/subscribe', { subscription: sub, time: '7am', tz: 'America/New_York' })).status, 400);
assert.equal((await call('POST', '/subscribe', { subscription: sub, time: '07:00', tz: 'Nowhere/City' })).status, 400);
assert.equal((await call('POST', '/subscribe', { subscription: sub, time: '07:00', tz: 'America/New_York' })).status, 200);
assert.equal(kvStore.size, 1);

// push schedule: 7:00 New York on Jan 5 2027 = 12:00 UTC
const at = (iso) => Date.parse(iso);
calls.length = 0;
assert.equal(await sendDue(env, at('2027-01-05T11:44:00Z')), 0, 'before time');
assert.equal(await sendDue(env, at('2027-01-05T12:05:00Z')), 1, 'in window');
const pc = calls.find(c => c.url === 'https://push.example/abc');
assert.ok(pc.opts.headers.Authorization.startsWith('vapid t=') && pc.opts.headers.Authorization.endsWith('k=' + pubB64));
assert.equal(await sendDue(env, at('2027-01-05T12:10:00Z')), 0, 'only once a day');
assert.equal(await sendDue(env, at('2027-01-05T12:20:00Z')), 0, 'after window');
assert.equal(await sendDue(env, at('2027-01-06T12:01:00Z')), 1, 'next day');
// VAPID JWT is a valid ES256 signature for the audience
const jwt = (await vapidJwt(env, 'https://push.example', 1000)).split('.');
assert.equal(JSON.parse(Buffer.from(jwt[1], 'base64url')).aud, 'https://push.example');
assert.ok(await crypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, kp.publicKey, Buffer.from(jwt[2], 'base64url'), new TextEncoder().encode(jwt[0] + '.' + jwt[1])));
// optional evening reminder: second time, own once-a-day flag
assert.equal((await call('POST', '/subscribe', { subscription: sub, time: '07:00', time2: '9pm', tz: 'America/New_York' })).status, 400);
assert.equal((await call('POST', '/subscribe', { subscription: sub, time: '', time2: '', tz: 'America/New_York' })).status, 400);
assert.equal((await call('POST', '/subscribe', { subscription: sub, time: '07:00', time2: '21:30', tz: 'America/New_York' })).status, 200);
assert.equal(await sendDue(env, at('2027-01-06T02:35:00Z')), 1, 'evening time (21:35 ET) sends');
assert.equal(await sendDue(env, at('2027-01-06T02:40:00Z')), 0, 'evening only once a day');
assert.equal(await sendDue(env, at('2027-01-07T12:05:00Z')), 1, 'morning time still sends the next day');
assert.equal((await call('POST', '/subscribe', { subscription: sub, time: '', time2: '21:30', tz: 'America/New_York' })).status, 200);
assert.equal(await sendDue(env, at('2027-01-08T02:31:00Z')), 1, 'evening only subscription sends');
await call('POST', '/subscribe', { subscription: sub, time: '07:00', tz: 'America/New_York' });

// dead subscriptions are removed; midnight and DST handled by the time zone
pushStatus = 410; await sendDue(env, at('2027-01-08T12:01:00Z')); assert.equal(kvStore.size, 0);
assert.deepEqual(localParts(at('2027-07-01T11:05:00Z'), 'America/New_York'), { date: '2027-07-01', minutes: 7 * 60 + 5 });
assert.equal(localParts(at('2027-01-05T05:00:00Z'), 'America/New_York').minutes, 0);
await call('POST', '/subscribe', { subscription: sub, time: '07:00', tz: 'America/New_York' });
await call('POST', '/unsubscribe', { endpoint: sub.endpoint }); assert.equal(kvStore.size, 0);
// private tallies
env.STATS_KEY = 'statskey123';
kvStore.clear();
assert.equal((await call('POST', '/event', { e: 'open', age: 0 })).status, 200);
await call('POST', '/event', { e: 'open', age: 0 }); await call('POST', '/event', { e: 'open', age: 8 });
await call('POST', '/event', { e: 'day_done', p: 'psalms' });
assert.equal((await call('POST', '/event', { e: 'hack', age: 1 })).status, 400);
assert.equal((await call('GET', '/stats')).status, 401);
const sr = await worker.fetch(new Request('https://api.example/stats', { headers: { 'X-Stats-Key': 'statskey123', Origin: 'https://app.example' } }), env);
const sj = await sr.json(); const day = new Date().toISOString().slice(0, 10);
assert.equal(sj[day + ':open:d0'], 2); assert.equal(sj[day + ':open:d7_13'], 1); assert.equal(sj[day + ':day_done:psalms'], 1);
assert.equal(Object.keys(sj).length, 3);
assert.equal((await call('GET', '/nope')).status, 404);
console.log('worker tests passed');
