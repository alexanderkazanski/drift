// Stripe webhook → Supabase pro_subscribers.
// Env (Vercel): STRIPE_WEBHOOK_SECRET, SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY,
// STRIPE_PRODUCT_MAP = {"prod_...":"drift","prod_...":"pass"}
// Endpoint: https://drift.stickaroundlife.shop/api/stripe-webhook

import Stripe from 'stripe'
import { createClient } from '@supabase/supabase-js'

export const config = { api: { bodyParser: false } }

const verifier = new Stripe('sk_test_placeholder_unused_for_verify')

function rawBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = []
    req.on('data', (c) => chunks.push(c))
    req.on('end', () => resolve(Buffer.concat(chunks)))
    req.on('error', reject)
  })
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end()

  let event
  try {
    event = verifier.webhooks.constructEvent(
      await rawBody(req),
      req.headers['stripe-signature'],
      process.env.STRIPE_WEBHOOK_SECRET,
    )
  } catch (err) {
    return res.status(400).send(`Webhook signature failed: ${err.message}`)
  }

  const map = JSON.parse(process.env.STRIPE_PRODUCT_MAP || '{}')
  const sb = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY)

  if (event.type === 'checkout.session.completed') {
    const s = event.data.object
    const email = s.customer_details?.email || s.customer_email
    let products = (s.line_items?.data || []).map((li) => map[li.price?.product]).filter(Boolean)
    if (!products.length) products = ['pass'] // safest fallback until STRIPE_PRODUCT_MAP is set
    if (email) {
      await sb.from('pro_subscribers').upsert(
        {
          email: email.toLowerCase().trim(),
          products,
          stripe_customer: s.customer,
          status: 'active',
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'email' },
      )
    }
  }

  if (event.type === 'customer.subscription.deleted') {
    await sb
      .from('pro_subscribers')
      .update({ status: 'canceled', updated_at: new Date().toISOString() })
      .eq('stripe_customer', event.data.object.customer)
  }

  res.json({ received: true })
}
