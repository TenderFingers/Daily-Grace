# Morning Light backend

A single Cloudflare Worker. It creates Stripe checkout pages, confirms who has paid, redeems free
access codes, and sends the daily reminder. See the setup guide doc for the click-by-click version.

Files: `index.js` (the Worker), `wrangler.toml` (settings), `gen-keys.mjs` (makes the secrets),
`test.mjs` (run with `node test.mjs`).

Secrets to set with `npx wrangler secret put NAME`:
STRIPE_SECRET_KEY, STRIPE_PRICE_YEARLY, STRIPE_PRICE_MONTHLY, TOKEN_SECRET, FREE_CODES,
VAPID_PRIVATE_JWK, VAPID_PUBLIC_KEY.

Deploy: `npx wrangler deploy`. Then put the Worker address in `config.js` as API_BASE.
