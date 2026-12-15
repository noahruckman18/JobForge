-- ============================================================================
-- JOBFORGE CRM — MULTI-TENANT SUPABASE POSTGRESQL SCHEMA & RLS POLICIES
-- Engineered by NTB Development (NTB Enterprise LLC)
-- Includes: Tenants, Customers, Properties, Jobs, Expenses, Payments & Scoped Email Logs
-- ============================================================================

create extension if not exists "uuid-ossp";

-- 1. TENANTS (Contractor Accounts / White-Label Instances)
create table if not exists public.tenants (
  id uuid primary key default uuid_generate_v4(),
  company_name text not null,
  owner_name text not null,
  phone text,
  email text,
  bg_color text default '#090B0E',
  primary_color text default '#11141B',
  card_color text default '#181D27',
  accent_color text default '#FFA500',
  secondary_color text default '#E10600',
  logo_text text default 'VE',
  logo_url text,
  neatbooks_webhook_url text,
  gmail_filter_label text default 'JobForge',
  created_at timestamptz default now()
);

-- 2. TENANT USERS (Role-Based Access)
create table if not exists public.tenant_users (
  id uuid primary key default uuid_generate_v4(),
  tenant_id uuid references public.tenants(id) on delete cascade not null,
  auth_user_id uuid references auth.users(id) on delete cascade not null,
  full_name text not null,
  role text check (role in ('owner', 'estimator', 'crew_lead', 'super_admin')) default 'owner',
  created_at timestamptz default now(),
  unique (tenant_id, auth_user_id)
);

-- 3. CUSTOMERS
create table if not exists public.customers (
  id uuid primary key default uuid_generate_v4(),
  tenant_id uuid references public.tenants(id) on delete cascade not null,
  name text not null,
  customer_type text default 'Homeowner',
  phone text,
  email text,
  lead_source text default 'Call / Text',
  notes text,
  created_at timestamptz default now()
);

-- 4. PROPERTIES
create table if not exists public.properties (
  id uuid primary key default uuid_generate_v4(),
  tenant_id uuid references public.tenants(id) on delete cascade not null,
  customer_id uuid references public.customers(id) on delete cascade not null,
  address text not null,
  nickname text,
  aerial_image_url text,
  roof_squares text,
  roof_pitch text,
  created_at timestamptz default now()
);

-- 5. JOBS
create table if not exists public.jobs (
  id uuid primary key default uuid_generate_v4(),
  tenant_id uuid references public.tenants(id) on delete cascade not null,
  customer_id uuid references public.customers(id) on delete cascade not null,
  property_id uuid references public.properties(id) on delete cascade not null,
  title text not null,
  service_template_id text,
  stage text not null default 'New Lead',
  hold_status text default '',
  next_action text,
  next_action_due date,
  scheduled_date date,
  assigned_crew text default 'Unassigned',
  deposit_checked boolean default false,
  materials_checked boolean default false,
  is_insurance boolean default false,
  insurance_claim_num text,
  adjuster_name text,
  adjuster_phone text,
  adjuster_email text,
  measurements text,
  estimate_json jsonb default '{}'::jsonb,
  neatbooks_sync_status text default 'pending',
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- 6. JOB PHOTOS
create table if not exists public.job_photos (
  id uuid primary key default uuid_generate_v4(),
  tenant_id uuid references public.tenants(id) on delete cascade not null,
  job_id uuid references public.jobs(id) on delete cascade not null,
  phase text check (phase in ('before', 'during', 'after')) default 'before',
  checklist_id text,
  caption text,
  storage_url text not null,
  share_with_homeowner boolean default true,
  created_at timestamptz default now()
);

-- 7. ACTUAL JOB EXPENSES
create table if not exists public.job_expenses (
  id uuid primary key default uuid_generate_v4(),
  tenant_id uuid references public.tenants(id) on delete cascade not null,
  job_id uuid references public.jobs(id) on delete cascade not null,
  vendor text not null,
  category text check (category in ('Materials', 'Subcontractor Labor', 'Dumpster / Disposal', 'Permits / Other')) default 'Materials',
  amount numeric(12, 2) not null,
  expense_date date default current_date,
  notes text,
  created_at timestamptz default now()
);

-- 8. CUSTOMER PAYMENTS
create table if not exists public.job_payments (
  id uuid primary key default uuid_generate_v4(),
  tenant_id uuid references public.tenants(id) on delete cascade not null,
  job_id uuid references public.jobs(id) on delete cascade not null,
  amount numeric(12, 2) not null,
  method text default 'Check',
  check_number text,
  payment_date date default current_date,
  created_at timestamptz default now()
);

-- 9. TENANT GOOGLE WORKSPACE CONNECTION METADATA (Encrypted Refresh Token stored server-side only)
create table if not exists public.tenant_email_connections (
  id uuid primary key default uuid_generate_v4(),
  tenant_id uuid references public.tenants(id) on delete cascade not null,
  auth_user_id uuid references auth.users(id) on delete cascade not null,
  provider text default 'google_workspace',
  connected_email text not null,
  gmail_label_id text,
  gmail_label_name text default 'JobForge',
  encrypted_refresh_token text,
  oauth_mode text check (oauth_mode in ('testing', 'production')) default 'testing',
  last_synced_at timestamptz,
  created_at timestamptz default now(),
  unique (tenant_id, connected_email)
);

-- 10. JOB EMAIL THREAD LOGS (Only messages inside the 'JobForge' label are synced)
create table if not exists public.job_email_messages (
  id uuid primary key default uuid_generate_v4(),
  tenant_id uuid references public.tenants(id) on delete cascade not null,
  job_id uuid references public.jobs(id) on delete set null,
  customer_id uuid references public.customers(id) on delete set null,
  gmail_message_id text not null,
  gmail_thread_id text not null,
  direction text check (direction in ('inbound', 'outbound')) not null,
  from_name text,
  from_email text not null,
  to_email text not null,
  subject text,
  snippet text,
  body_text text,
  gmail_label text default 'JobForge',
  is_read boolean default false,
  sent_at timestamptz default now(),
  unique (tenant_id, gmail_message_id)
);

-- ENABLE ROW-LEVEL SECURITY (Strict Multi-Tenant Isolation)
alter table public.tenants enable row level security;
alter table public.tenant_users enable row level security;
alter table public.customers enable row level security;
alter table public.properties enable row level security;
alter table public.jobs enable row level security;
alter table public.job_photos enable row level security;
alter table public.job_expenses enable row level security;
alter table public.job_payments enable row level security;
alter table public.tenant_email_connections enable row level security;
alter table public.job_email_messages enable row level security;

create or replace function public.user_tenant_ids()
returns setof uuid language sql security definer stable as $$
  select tenant_id from public.tenant_users where auth_user_id = auth.uid();
$$;

create policy "Tenant isolation on customers" on public.customers
  for all using (tenant_id in (select public.user_tenant_ids()));

create policy "Tenant isolation on properties" on public.properties
  for all using (tenant_id in (select public.user_tenant_ids()));

create policy "Tenant isolation on jobs" on public.jobs
  for all using (tenant_id in (select public.user_tenant_ids()));

create policy "Tenant isolation on photos" on public.job_photos
  for all using (tenant_id in (select public.user_tenant_ids()));

create policy "Tenant isolation on expenses" on public.job_expenses
  for all using (tenant_id in (select public.user_tenant_ids()));

create policy "Tenant isolation on payments" on public.job_payments
  for all using (tenant_id in (select public.user_tenant_ids()));

create policy "Tenant isolation on email connections" on public.tenant_email_connections
  for all using (tenant_id in (select public.user_tenant_ids()));

create policy "Tenant isolation on job email messages" on public.job_email_messages
  for all using (tenant_id in (select public.user_tenant_ids()));
