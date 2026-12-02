// Stripe Payment Links — create in dashboard.stripe.com → Payment Links,
// then paste the URLs here. Each link should point back to
// https://drift.stickaroundlife.shop/app on success.

export const STRIPE_LINKS = {
  // Drift Pro — $3.99/month subscription
  pro: 'https://buy.stripe.com/REPLACE_DRIFT_PRO',
  // Drift Pro annual — $29/year subscription
  proAnnual: 'https://buy.stripe.com/REPLACE_DRIFT_PRO_ANNUAL',
  // Stick Around Life Pass — $7.99/month, unlocks Pro in every app
  pass: 'https://buy.stripe.com/REPLACE_PASS_MONTHLY',
  // Pass annual — $59/year
  passAnnual: 'https://buy.stripe.com/REPLACE_PASS_ANNUAL',
} as const

export const paymentsReady = !Object.values(STRIPE_LINKS).some((u) =>
  u.includes('REPLACE_'),
)
