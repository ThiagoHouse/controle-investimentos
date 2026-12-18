-- Cole no SQL Editor do Supabase (Dashboard > SQL > New query).

create table public.holdings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  ticker text not null,
  name text,
  avg_price numeric(18, 6) not null default 0 check (avg_price >= 0),
  quantity numeric(18, 6) not null default 0 check (quantity >= 0),
  dividend_per_share_month numeric(18, 6) not null default 0 check (dividend_per_share_month >= 0),
  dividends_lifetime numeric(18, 6) not null default 0 check (dividends_lifetime >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, ticker)
);

create table public.dividend_months (
  id uuid primary key default gen_random_uuid(),
  holding_id uuid not null references public.holdings (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  year_month text not null,
  dividend_per_share numeric(18, 6) not null default 0 check (dividend_per_share >= 0),
  quantity numeric(18, 6) not null default 0 check (quantity >= 0),
  total_amount numeric(18, 6) not null default 0 check (total_amount >= 0),
  created_at timestamptz not null default now(),
  unique (holding_id, year_month)
);

create index holdings_user_id_idx on public.holdings (user_id);
create index dividend_months_user_year_idx
  on public.dividend_months (user_id, year_month desc);
create index dividend_months_holding_idx
  on public.dividend_months (holding_id);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger holdings_set_updated_at
  before update on public.holdings
  for each row
  execute function public.set_updated_at();

alter table public.holdings enable row level security;
alter table public.dividend_months enable row level security;

create policy "Usuario gerencia as proprias holdings"
  on public.holdings
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Usuario gerencia os proprios dividendos mensais"
  on public.dividend_months
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
