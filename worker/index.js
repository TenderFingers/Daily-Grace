// Seedtime backend (Cloudflare Worker). Static app stays on GitHub Pages; this handles
// payments (Stripe Checkout), unlock tokens, free-access codes, and daily reminder pushes.
// Secrets and settings come from the Worker environment (see README.md). Nothing is stored for
// payments: Stripe is asked live. The only stored data is reminder subscriptions (KV: SUBS).

var enc = new TextEncoder();

function b64u(buf) {
  var bytes = buf instanceof Uint8Array ? buf : new Uint8Array(buf), s = '';
  for (var i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
function unb64u(str) {
  str = str.replace(/-/g, '+').replace(/_/g, '/');
  while (str.length % 4) str += '=';
  var bin = atob(str), out = new Uint8Array(bin.length);
  for (var i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}
function hmacKey(secret) {
  return crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']);
}

// ---------- unlock tokens: base64url(payload).base64url(hmac) ----------
async function signToken(env, payload) {
  var body = b64u(enc.encode(JSON.stringify(payload)));
  var sig = await crypto.subtle.sign('HMAC', await hmacKey(env.TOKEN_SECRET), enc.encode(body));
  return body + '.' + b64u(sig);
}
async function readToken(env, token) {
  if (typeof token !== 'string' || token.indexOf('.') < 0) return null;
  var parts = token.split('.');
  if (parts.length !== 2) return null;
  var ok = await crypto.subtle.verify('HMAC', await hmacKey(env.TOKEN_SECRET), unb64u(parts[1]), enc.encode(parts[0]));
  if (!ok) return null;
  try { return JSON.parse(new TextDecoder().decode(unb64u(parts[0]))); } catch (e) { return null; }
}

// ---------- helpers ----------
function cors(env, req) {
  var allowed = env.ALLOWED_ORIGIN || '';
  var origin = req.headers.get('Origin') || '';
  return {
    'Access-Control-Allow-Origin': origin && origin === allowed ? origin : allowed,
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, X-Stats-Key',
    'Vary': 'Origin'
  };
}
function json(env, req, data, status) {
  var h = cors(env, req); h['Content-Type'] = 'application/json';
  return new Response(JSON.stringify(data), { status: status || 200, headers: h });
}
async function stripe(env, path, method, form) {
  var r = await fetch('https://api.stripe.com/v1/' + path, {
    method: method || 'GET',
    headers: Object.assign({ Authorization: 'Bearer ' + env.STRIPE_SECRET_KEY }, form ? { 'Content-Type': 'application/x-www-form-urlencoded' } : {}),
    body: form ? new URLSearchParams(form).toString() : undefined
  });
  var data = await r.json();
  if (!r.ok) { var e = new Error((data.error && data.error.message) || 'Stripe error'); e.status = r.status; throw e; }
  return data;
}
function periodEndMs(session) {
  var sub = session.subscription;
  if (sub && typeof sub === 'object' && sub.current_period_end) return sub.current_period_end * 1000;
  return (session.created + 366 * 86400) * 1000;
}
function subActive(session) {
  var sub = session.subscription;
  if (!sub || typeof sub !== 'object') return true; // paid one-time session
  return sub.status === 'active' || sub.status === 'trialing';
}

// ---------- routes ----------
async function checkout(env, req) {
  var base = env.APP_URL.replace(/\/$/, '');
  var body = await req.json().catch(function () { return {}; });
  var price = body.plan === 'monthly' ? env.STRIPE_PRICE_MONTHLY : env.STRIPE_PRICE_YEARLY;
  if (!price) return json(env, req, { error: 'plan not available' }, 400);
  var s = await stripe(env, 'checkout/sessions', 'POST', {
    mode: 'subscription',
    'line_items[0][price]': price,
    'line_items[0][quantity]': '1',
    success_url: base + '/#unlock-{CHECKOUT_SESSION_ID}',
    cancel_url: base + '/#plan',
    allow_promotion_codes: 'true'
  });
  return json(env, req, { url: s.url });
}

async function verify(env, req, url) {
  var id = url.searchParams.get('session_id') || '';
  if (!/^cs_[A-Za-z0-9_]+$/.test(id)) return json(env, req, { error: 'bad session' }, 400);
  var s = await stripe(env, 'checkout/sessions/' + id + '?expand[]=subscription', 'GET');
  var paid = s.status === 'complete' && (s.payment_status === 'paid' || s.payment_status === 'no_payment_required');
  if (!paid || !subActive(s)) return json(env, req, { error: 'not paid' }, 402);
  var exp = periodEndMs(s);
  return json(env, req, { token: await signToken(env, { kind: 'paid', sid: s.id, exp: exp }), exp: exp });
}

async function refresh(env, req) {
  var body = await req.json().catch(function () { return {}; });
  var t = await readToken(env, body.token);
  if (!t || t.kind !== 'paid') return json(env, req, { error: 'bad token' }, 401);
  var s = await stripe(env, 'checkout/sessions/' + t.sid + '?expand[]=subscription', 'GET');
  if (!subActive(s)) return json(env, req, { error: 'not active' }, 402);
  var exp = periodEndMs(s);
  return json(env, req, { token: await signToken(env, { kind: 'paid', sid: t.sid, exp: exp }), exp: exp });
}

async function redeem(env, req) {
  var body = await req.json().catch(function () { return {}; });
  var code = String(body.code || '').trim().toLowerCase();
  var codes = String(env.FREE_CODES || '').split(',').map(function (c) { return c.trim().toLowerCase(); }).filter(Boolean);
  if (!code || codes.indexOf(code) < 0) return json(env, req, { error: 'unknown code' }, 404);
  var days = parseInt(env.FREE_CODE_DAYS || '365', 10);
  var exp = Date.now() + days * 86400000;
  return json(env, req, { token: await signToken(env, { kind: 'free', exp: exp }), exp: exp });
}

async function subKey(endpoint) {
  return 'sub:' + b64u(await crypto.subtle.digest('SHA-256', enc.encode(endpoint)));
}
async function subscribe(env, req) {
  var b = await req.json().catch(function () { return {}; });
  var sub = b.subscription;
  if (!sub || typeof sub.endpoint !== 'string' || sub.endpoint.indexOf('https://') !== 0) return json(env, req, { error: 'bad subscription' }, 400);
  var t1 = b.time || '', t2 = b.time2 || '';
  var okT = function (t) { return /^([01]\d|2[0-3]):[0-5]\d$/.test(t); };
  if ((t1 && !okT(t1)) || (t2 && !okT(t2)) || (!t1 && !t2)) return json(env, req, { error: 'bad time' }, 400);
  try { new Intl.DateTimeFormat('en-US', { timeZone: b.tz }); } catch (e) { return json(env, req, { error: 'bad timezone' }, 400); }
  await env.SUBS.put(await subKey(sub.endpoint), JSON.stringify({ endpoint: sub.endpoint, time: t1, time2: t2, tz: b.tz, last: '', last2: '' }));
  return json(env, req, { ok: true });
}
async function unsubscribe(env, req) {
  var b = await req.json().catch(function () { return {}; });
  if (typeof b.endpoint === 'string') await env.SUBS.delete(await subKey(b.endpoint));
  return json(env, req, { ok: true });
}

// ---------- web push (empty payload, VAPID only) ----------
async function vapidJwt(env, audience, nowSec) {
  var key = await crypto.subtle.importKey('jwk', JSON.parse(env.VAPID_PRIVATE_JWK), { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
  var head = b64u(enc.encode(JSON.stringify({ typ: 'JWT', alg: 'ES256' })));
  var claims = b64u(enc.encode(JSON.stringify({ aud: audience, exp: nowSec + 12 * 3600, sub: env.VAPID_SUBJECT })));
  var sig = await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, key, enc.encode(head + '.' + claims));
  return head + '.' + claims + '.' + b64u(sig);
}
async function sendPush(env, endpoint, nowSec) {
  var jwt = await vapidJwt(env, new URL(endpoint).origin, nowSec);
  return fetch(endpoint, { method: 'POST', headers: { Authorization: 'vapid t=' + jwt + ', k=' + env.VAPID_PUBLIC_KEY, TTL: '3600', Urgency: 'normal', 'Content-Length': '0' } });
}
function localParts(ms, tz) {
  var f = new Intl.DateTimeFormat('en-CA', { timeZone: tz, hour12: false, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' });
  var o = {}; f.formatToParts(new Date(ms)).forEach(function (p) { o[p.type] = p.value; });
  var hh = o.hour === '24' ? '00' : o.hour;
  return { date: o.year + '-' + o.month + '-' + o.day, minutes: parseInt(hh, 10) * 60 + parseInt(o.minute, 10) };
}
// Runs every 15 minutes. A reminder is due once per local day, during the 15 minutes after its time.
async function sendDue(env, nowMs) {
  var cursor, sent = 0;
  do {
    var page = await env.SUBS.list({ prefix: 'sub:', cursor: cursor });
    for (var i = 0; i < page.keys.length; i++) {
      var k = page.keys[i].name, raw = await env.SUBS.get(k);
      if (!raw) continue;
      var s = JSON.parse(raw), lp = localParts(nowMs, s.tz), due = false, dirty = false;
      var slots = [['time', 'last'], ['time2', 'last2']];
      for (var q = 0; q < slots.length; q++) {
        var tm = s[slots[q][0]];
        if (!tm) continue;
        var want = parseInt(tm.slice(0, 2), 10) * 60 + parseInt(tm.slice(3), 10);
        if (lp.minutes >= want && lp.minutes < want + 15 && s[slots[q][1]] !== lp.date) { due = slots[q][1]; break; }
      }
      if (!due) continue;
      var r;
      try { r = await sendPush(env, s.endpoint, Math.floor(nowMs / 1000)); }
      catch (e) { s.dbg = { t: nowMs, err: String((e && e.message) || e).slice(0, 200) }; await env.SUBS.put(k, JSON.stringify(s)); continue; }
      if (r.status === 404 || r.status === 410) { await env.SUBS.delete(k); continue; }
      if (r.ok) { s[due] = lp.date; delete s.dbg; await env.SUBS.put(k, JSON.stringify(s)); sent++; }
      else { s.dbg = { t: nowMs, status: r.status, body: (await r.text().catch(function () { return ''; })).slice(0, 200) }; await env.SUBS.put(k, JSON.stringify(s)); }
    }
    cursor = page.list_complete ? undefined : page.cursor;
  } while (cursor);
  return sent;
}

// ---------- private tallies: no names, no ids, no IP. Just counts per day. ----------
function ageBucket(a) {
  a = Math.floor(+a);
  if (!(a >= 0)) return 'd0';
  if (a === 0) return 'd0'; if (a === 1) return 'd1'; if (a <= 6) return 'd2_6';
  if (a <= 13) return 'd7_13'; if (a <= 29) return 'd14_29'; return 'd30p';
}
async function event(env, req) {
  var b = await req.json().catch(function () { return {}; });
  if (b.e !== 'open' && b.e !== 'day_done') return json(env, req, { error: 'bad event' }, 400);
  var tag = b.e === 'open' ? ageBucket(b.age) : (/^[a-z]{2,12}$/.test(String(b.p || '')) ? b.p : 'x');
  var key = 'm:' + new Date().toISOString().slice(0, 10) + ':' + b.e + ':' + tag;
  var n = parseInt((await env.SUBS.get(key)) || '0', 10) + 1;
  await env.SUBS.put(key, String(n), { expirationTtl: 60 * 60 * 24 * 400 });
  return json(env, req, { ok: true });
}
async function stats(env, req) {
  if (!env.STATS_KEY || req.headers.get('X-Stats-Key') !== env.STATS_KEY) return json(env, req, { error: 'no' }, 401);
  var out = {}, list = await env.SUBS.list({ prefix: 'm:' });
  for (var k of list.keys) out[k.name.slice(2)] = parseInt((await env.SUBS.get(k.name)) || '0', 10);
  return json(env, req, out);
}

export default {
  async fetch(req, env) {
    var url = new URL(req.url);
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors(env, req) });
    try {
      if (req.method === 'POST' && url.pathname === '/checkout') return await checkout(env, req);
      if (req.method === 'GET' && url.pathname === '/verify') return await verify(env, req, url);
      if (req.method === 'POST' && url.pathname === '/refresh') return await refresh(env, req);
      if (req.method === 'POST' && url.pathname === '/redeem') return await redeem(env, req);
      if (req.method === 'POST' && url.pathname === '/subscribe') return await subscribe(env, req);
      if (req.method === 'POST' && url.pathname === '/unsubscribe') return await unsubscribe(env, req);
      if (req.method === 'POST' && url.pathname === '/event') return await event(env, req);
      if (req.method === 'GET' && url.pathname === '/stats') return await stats(env, req);
      return json(env, req, { error: 'not found' }, 404);
    } catch (e) {
      return json(env, req, { error: e.message || 'error' }, e.status && e.status < 500 ? 400 : 500);
    }
  },
  async scheduled(event, env) {
    var t = event.scheduledTime || Date.now(), info = { t: t };
    try { info.sent = await sendDue(env, t); } catch (e) { info.err = String((e && e.message) || e).slice(0, 200); }
    await env.SUBS.put('dbg:cron', JSON.stringify(info));
  }
};
export { signToken, readToken, sendDue, localParts, vapidJwt };
