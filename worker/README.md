# Morning Light backend

A single Cloudflare Worker. It creates Stripe checkout pages, confirms who has paid, redeems free
access codes, and sends the daily reminder. See the setup guide doc for the click-by-click version.

Files: `index.js` (the Worker), `wrangler.toml` (settings), `gen-keys.mjs` (makes the secrets),
`test.mjs` (run with `node test.mjs`).

Secrets to set with `npx wrangler secret put NAME`:
STRIPE_SECRET_KEY, STRIPE_PRICE_YEARLY, STRIPE_PRICE_MONTHLY, TOKEN_SECRET, FREE_CODES,
VAPID_PRIVATE_JWK, VAPID_PUBLIC_KEY.

Deploy: `npx wrangler deploy`. Then put the Worker address in `config.js` as API_BASE.

## Private usage counts (optional)

Turn on `COUNTS_LIVE: true` in `config.js` and the app sends two tallies to your Worker: "opened the app today" (grouped by how many days since the person first opened it: day 0, 1, 2-6, 7-13, 14-29, 30+) and "finished a day" (with the path name). No names, no ids, no IP addresses are stored, only counts per day.

To read them, set a secret and ask the Worker:

    npx wrangler secret put STATS_KEY        (pick any long random phrase)
    curl -H "X-Stats-Key: YOUR_PHRASE" https://YOUR-WORKER.workers.dev/stats

You get lines like `2027-02-17:open:d7_13: 12`, meaning 12 opens on that day came from people in their second week. That tells you whether people come back.
