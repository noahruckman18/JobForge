-- ============================================================================
-- JOBFORGE CRM — MULTI-TENANT SUPABASE POSTGRESQL SCHEMA & RLS POLICIES (v5.3)
-- Engineered by NTB Development (NTB Enterprise LLC)
-- Includes: Tenants, Feature Flags, Super-Admin Provisioning, Direct Neatbooks
-- Auto-Sync & Automatic Reversing Entries Audit Log, Scoped Gmail Integration
-- ============================================================================

create extension if not exists "uuid-ossp";

-- 1. TENANTS (Contractor Accounts / White-Label Instances)
create table if not exists public.tenants (
  id uuid primary key default uuid_generate_v4(),
  company_name text not null,
  owner_name text not null,
  phone text,
  email text,
  trade_template text default 'roofing_exteriors',
  theme_preset text default 'amber-crimson-obsidian',
  bg_color text default '#090B0E',
  primary_color text default '#11141B',
  card_color text default '#181D27',
  accent_color text default '#FFA500',
  secondary_color text default '#E10600',
  logo_text text default 'VE',
  logo_url text,
  neatbooks_auto_sync boolean default true,
  neatbooks_webhook_url text,
  gmail_inbox_enabled boolean default true,
  gmail_filter_label text default 'JobForge',
  schedule_enabled boolean default true,
  feature_flags jsonb default '{"neatbooks_auto_sync": true, "gmail_inbox_enabled": true, "schedule_enabled": true, "job_costing_enabled": true}'::jsonb,
  status text check (status in ('active', 'trial', 'paused')) default 'active',
  created_at timestamptz default now()
);

-- 2. TENANT USERS (Role-Based Access)
create table if not exists public.tenant_users (
  id uuid primary key default uuid_generate_v4(),
  tenant_id uuid references public.tenants(id) on delete cascade not null,
  auth_user_id uuid references auth.users(id) on delete cascade not null,
  full_name text not null,
  email text not null,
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

-- 5. JOBS (with direct Neatbooks sync state: pending | synced | reversed | failed)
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
  neatbooks_sync_state text check (neatbooks_sync_state in ('pending', 'synced', 'reversed', 'failed')) default 'pending',
  neatbooks_last_synced_at timestamptz,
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

-- 9. NEATBOOKS DIRECT SYNC & REVERSAL AUDIT EVENTS
-- Logs every automatic `job.closed` push and `job.reversed` offsetting entry pullback
create table if not exists public.neatbooks_sync_events (
  id uuid primary key default uuid_generate_v4(),
  tenant_id uuid references public.tenants(id) on delete cascade not null,
  job_id uuid references public.jobs(id) on delete set null,
  crm_job_id text not null,
  event_type text check (event_type in ('job.closed', 'job.reversed')) not null,
  previous_stage text,
  new_stage text,
  payload_json jsonb not null,
  delivery_status text check (delivery_status in ('delivered', 'retrying', 'failed')) default 'delivered',
  created_at timestamptz default now()
);

-- 10. TENANT GOOGLE WORKSPACE CONNECTION METADATA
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

-- 11. JOB EMAIL THREAD LOGS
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

-- ENABLE ROW-LEVEL SECURITY
alter table public.tenants enable row level security;
alter table public.tenant_users enable row level security;
alter table public.customers enable row level security;
alter table public.properties enable row level security;
alter table public.jobs enable row level security;
alter table public.job_photos enable row level security;
alter table public.job_expenses enable row level security;
alter table public.job_payments enable row level security;
alter table public.neatbooks_sync_events enable row level security;
alter table public.tenant_email_connections enable row level security;
alter table public.job_email_messages enable row level security;

create or replace function public.user_tenant_ids()
returns setof uuid language sql security definer stable as $$
  select tenant_id from public.tenant_users where auth_user_id = auth.uid();
$$;

create or replace function public.is_super_admin()
returns boolean language sql security definer stable as $$
  select exists (
    select 1 from public.tenant_users
    where auth_user_id = auth.uid() and role = 'super_admin'
  );
$$;

create policy "Super admin full access on tenants" on public.tenants
  for all using (public.is_super_admin() or id in (select public.user_tenant_ids()));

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

create policy "Tenant isolation on neatbooks sync events" on public.neatbooks_sync_events
  for all using (public.is_super_admin() or tenant_id in (select public.user_tenant_ids()));

create policy "Tenant isolation on email connections" on public.tenant_email_connections
  for all using (tenant_id in (select public.user_tenant_ids()));

create policy "Tenant isolation on job email messages" on public.job_email_messages
  for all using (tenant_id in (select public.user_tenant_ids()));
