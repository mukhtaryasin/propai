-- PropPilot AI initial schema

create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  email text,
  avatar_url text,
  role text default 'user',
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table properties (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  title text not null,
  address text,
  suburb text,
  state text,
  postcode text,
  property_type text,
  purchase_price numeric,
  deposit_amount numeric,
  loan_amount numeric,
  interest_rate numeric,
  loan_term_years int default 30,
  weekly_rent numeric,
  council_rates_annual numeric,
  insurance_annual numeric,
  strata_annual numeric,
  maintenance_annual numeric,
  latitude numeric,
  longitude numeric,
  notes text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table property_analyses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  property_id uuid references properties(id) on delete cascade not null,
  gross_yield numeric,
  net_yield numeric,
  monthly_repayment numeric,
  monthly_income numeric,
  monthly_expenses numeric,
  monthly_cash_flow numeric,
  annual_cash_flow numeric,
  ai_rating text,
  ai_summary text,
  risk_notes text,
  created_at timestamptz default now()
);

create table suburb_reports (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  suburb text not null,
  state text,
  postcode text,
  median_house_price numeric,
  median_unit_price numeric,
  gross_yield numeric,
  vacancy_rate numeric,
  population_growth numeric,
  nearby_schools jsonb,
  nearby_transport jsonb,
  nearby_shops jsonb,
  latitude numeric,
  longitude numeric,
  ai_summary text,
  created_at timestamptz default now()
);

create table ai_reports (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  property_id uuid references properties(id) on delete set null,
  suburb_report_id uuid references suburb_reports(id) on delete set null,
  title text not null,
  report_type text not null,
  content jsonb not null,
  summary text,
  created_at timestamptz default now()
);

create table portfolio_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  property_id uuid references properties(id) on delete set null,
  name text not null,
  purchase_price numeric,
  current_value numeric,
  loan_balance numeric,
  weekly_rent numeric,
  monthly_expenses numeric,
  purchase_date date,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table watchlists (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  item_type text not null,
  item_name text not null,
  suburb text,
  state text,
  notes text,
  created_at timestamptz default now()
);

create table email_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  email text not null,
  subject text not null,
  status text,
  resend_id text,
  created_at timestamptz default now()
);

-- Profile trigger on signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, email, avatar_url)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name'),
    new.email,
    new.raw_user_meta_data->>'avatar_url'
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Enable RLS
alter table profiles enable row level security;
alter table properties enable row level security;
alter table property_analyses enable row level security;
alter table suburb_reports enable row level security;
alter table ai_reports enable row level security;
alter table portfolio_items enable row level security;
alter table watchlists enable row level security;
alter table email_logs enable row level security;

-- Profiles policies
create policy "Users can view own profile" on profiles for select using (auth.uid() = id);
create policy "Users can update own profile" on profiles for update using (auth.uid() = id);

-- Properties policies
create policy "Users can view own properties" on properties for select using (auth.uid() = user_id);
create policy "Users can insert own properties" on properties for insert with check (auth.uid() = user_id);
create policy "Users can update own properties" on properties for update using (auth.uid() = user_id);
create policy "Users can delete own properties" on properties for delete using (auth.uid() = user_id);

-- Property analyses policies
create policy "Users can view own analyses" on property_analyses for select using (auth.uid() = user_id);
create policy "Users can insert own analyses" on property_analyses for insert with check (auth.uid() = user_id);
create policy "Users can update own analyses" on property_analyses for update using (auth.uid() = user_id);
create policy "Users can delete own analyses" on property_analyses for delete using (auth.uid() = user_id);

-- Suburb reports policies
create policy "Users can view own suburb reports" on suburb_reports for select using (auth.uid() = user_id);
create policy "Users can insert own suburb reports" on suburb_reports for insert with check (auth.uid() = user_id);
create policy "Users can update own suburb reports" on suburb_reports for update using (auth.uid() = user_id);
create policy "Users can delete own suburb reports" on suburb_reports for delete using (auth.uid() = user_id);

-- AI reports policies
create policy "Users can view own ai reports" on ai_reports for select using (auth.uid() = user_id);
create policy "Users can insert own ai reports" on ai_reports for insert with check (auth.uid() = user_id);
create policy "Users can update own ai reports" on ai_reports for update using (auth.uid() = user_id);
create policy "Users can delete own ai reports" on ai_reports for delete using (auth.uid() = user_id);

-- Portfolio policies
create policy "Users can view own portfolio" on portfolio_items for select using (auth.uid() = user_id);
create policy "Users can insert own portfolio" on portfolio_items for insert with check (auth.uid() = user_id);
create policy "Users can update own portfolio" on portfolio_items for update using (auth.uid() = user_id);
create policy "Users can delete own portfolio" on portfolio_items for delete using (auth.uid() = user_id);

-- Watchlist policies
create policy "Users can view own watchlist" on watchlists for select using (auth.uid() = user_id);
create policy "Users can insert own watchlist" on watchlists for insert with check (auth.uid() = user_id);
create policy "Users can update own watchlist" on watchlists for update using (auth.uid() = user_id);
create policy "Users can delete own watchlist" on watchlists for delete using (auth.uid() = user_id);

-- Email logs policies
create policy "Users can view own email logs" on email_logs for select using (auth.uid() = user_id);
create policy "Users can insert own email logs" on email_logs for insert with check (auth.uid() = user_id);

-- Storage bucket for reports
insert into storage.buckets (id, name, public) values ('reports', 'reports', false);

create policy "Users can upload own reports"
  on storage.objects for insert
  with check (bucket_id = 'reports' and auth.uid()::text = (storage.foldername(name))[1]);

create policy "Users can view own reports"
  on storage.objects for select
  using (bucket_id = 'reports' and auth.uid()::text = (storage.foldername(name))[1]);

create policy "Users can delete own reports"
  on storage.objects for delete
  using (bucket_id = 'reports' and auth.uid()::text = (storage.foldername(name))[1]);
