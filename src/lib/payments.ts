// Stripe Payment Links — create in dashboard.stripe.com → Payment Links,
// then paste the URLs here. Each link should point back to
// https://drift.stickaroundlife.shop/app on success.

export const STRIPE_LINKS = {
  // Drift Pro — $3.99/month subscription
  pro: 'https://buy.stripe.com/4gM5kE3MI06kdpr12y6AM00',
  // Drift Pro annual — $29/year subscription
  proAnnual: 'https://buy.stripe.com/5kQ5kEcje8CQfxz9z46AM01',
  // Stick Around Life Pass — $7.99/month, unlocks Pro in every app
  pass: 'https://buy.stripe.com/5kQfZigzu5qE0CF26C6AM09',
  // Pass annual — $59/year
  passAnnual: 'https://buy.stripe.com/00waEYdnicT64SV7qW6AM0a',
} as const

export const paymentsReady = !Object.values(STRIPE_LINKS).some((u) =>
  u.includes('REPLACE_'),
)
