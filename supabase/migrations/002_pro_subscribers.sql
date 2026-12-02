-- Pro subscriptions, written by the Stripe webhook (service role only).
-- One row per Stripe customer email; products[] holds unlocked slugs
-- ('drift', 'stillpoint', 'stillwaters', 'lens', 'attention', 'pass').

create table if not exists pro_subscribers (
  email text primary key,
  products text[] not null default '{}',
  stripe_customer text,
  status text not null default 'active',
  updated_at timestamptz not null default now()
);

alter table pro_subscribers enable row level security;
-- No anon policies: reads go through pro_products() below; writes are
-- service-role only (the webhook).

create or replace function pro_products(p_email text)
returns text[]
language sql security definer stable
set search_path = public
as $$
  select products from pro_subscribers
  where email = lower(trim(p_email)) and status = 'active';
$$;

revoke all on function pro_products(text) from public;
grant execute on function pro_products(text) to anon, authenticated;
