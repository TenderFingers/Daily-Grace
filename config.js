// Seedtime settings. While PAYMENTS_LIVE is false (or API_BASE is empty), every path is open
// and no payment is taken, exactly like the test version. Turn payments on by filling these in.
window.ML_CONFIG = {
  PAYMENTS_LIVE: false,
  API_BASE: 'https://seedtime-api.tenderfingers.workers.dev',            // your Worker address, e.g. https://seedtime-api.yourname.workers.dev
  PRICE_YEARLY: null,      // shown on the plan page, e.g. 49.99 (must match the Stripe price)
  PRICE_MONTHLY: null,     // e.g. 6.99 (must match the Stripe price)
  PORTAL_URL: '',          // Stripe customer portal link, so people can cancel or change their plan
  FREE_PATHS: ['start', 'easter', 'still', 'abide', 'whole', 'sermon', 'fruit', 'lords', 'grace', 'psalms', 'night', 'country'],  // everything else (Lent, Advent, Christmastide, Eastertide) is paid
  COUNTS_LIVE: false,      // true = send private tallies (opens, days prayed) to your Worker; no names or ids
  VAPID_PUBLIC_KEY: 'BEPuOuCaCanYHIvLH7ghrQPxP6AnID4wU5rrxEx9INzC0SMxWWf7JWdIFJUxPIs0SmVQiEuqpbDXs_7kIqW8G5M'     // for daily reminders; leave empty to keep reminders off
};
