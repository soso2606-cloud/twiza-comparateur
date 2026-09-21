-- ===================================================================
-- Table: admin_users
-- ===================================================================
create table if not exists public.admin_users (
  user_id uuid not null primary key,
  role text default 'admin'::text not null
);
alter table public.admin_users enable row level security;

-- ===================================================================
-- Table: agencies
-- ===================================================================
create table if not exists public.agencies (
  id uuid default gen_random_uuid() not null primary key,
  owner_id uuid not null,
  name text not null,
  city text not null,
  phone text,
  email text,
  address text,
  status text default 'pending'::text,
  created_at timestamptz default now(),
  verified boolean default false not null,
  verified_at timestamptz,
  latitude numeric,
  longitude numeric
);
alter table public.agencies enable row level security;

-- ===================================================================
-- Table: agency_branches
-- ===================================================================
create table if not exists public.agency_branches (
  id uuid default gen_random_uuid() not null primary key,
  agency_id uuid not null,
  name text not null,
  city text not null,
  address text,
  phone text,
  created_at timestamptz default now()
);
alter table public.agency_branches enable row level security;

-- ===================================================================
-- Table: agency_documents
-- ===================================================================
create table if not exists public.agency_documents (
  id uuid default gen_random_uuid() not null primary key,
  agency_id uuid not null,
  name text not null,
  category text not null,
  file_url text not null,
  created_at timestamptz default now()
);
alter table public.agency_documents enable row level security;

-- ===================================================================
-- Table: agency_verification_documents
-- ===================================================================
create table if not exists public.agency_verification_documents (
  id uuid default gen_random_uuid() not null primary key,
  agency_id uuid not null,
  doc_type text not null,
  file_url text not null,
  status text default 'pending'::text not null,
  reject_reason text,
  created_at timestamptz default now(),
  reviewed_at timestamptz
);
alter table public.agency_verification_documents enable row level security;

-- ===================================================================
-- Table: ai_draft_responses
-- ===================================================================
create table if not exists public.ai_draft_responses (
  id uuid default gen_random_uuid() not null primary key,
  ticket_id uuid not null,
  draft_text text not null,
  final_text text,
  sent boolean default false not null,
  sent_at timestamptz,
  created_at timestamptz default now() not null,
  created_by uuid
);
alter table public.ai_draft_responses enable row level security;

-- ===================================================================
-- Table: blacklist_entries
-- ===================================================================
create table if not exists public.blacklist_entries (
  id uuid default gen_random_uuid() not null primary key,
  reporting_agency_id uuid not null,
  reporting_agency_name text not null,
  customer_name text not null,
  customer_phone text,
  reason text not null,
  created_at timestamptz default now(),
  status text default 'pending'::text not null
);
alter table public.blacklist_entries enable row level security;

-- ===================================================================
-- Table: bookings
-- ===================================================================
create table if not exists public.bookings (
  id uuid default gen_random_uuid() not null primary key,
  agency_id uuid not null,
  vehicle_id uuid,
  customer_name text not null,
  customer_phone text not null,
  customer_email text,
  start_date date not null,
  end_date date not null,
  pickup_city text,
  total_price numeric,
  commission numeric,
  status text default 'pending'::text,
  created_at timestamptz default now(),
  source text default 'direct'::text not null,
  client_id uuid
);
alter table public.bookings enable row level security;

-- ===================================================================
-- Table: clients
-- ===================================================================
create table if not exists public.clients (
  id uuid not null primary key,
  name text not null,
  phone text,
  created_at timestamptz default now(),
  address text,
  email text
);
alter table public.clients enable row level security;

-- ===================================================================
-- Table: customer_identity_docs
-- ===================================================================
create table if not exists public.customer_identity_docs (
  id uuid default gen_random_uuid() not null primary key,
  booking_id uuid not null,
  agency_id uuid not null,
  customer_name text not null,
  doc_type text not null,
  storage_path text not null,
  created_at timestamptz default now()
);
alter table public.customer_identity_docs enable row level security;

-- ===================================================================
-- Table: employee_shifts
-- ===================================================================
create table if not exists public.employee_shifts (
  id uuid default gen_random_uuid() not null primary key,
  agency_id uuid not null,
  employee_name text not null,
  shift_date date not null,
  start_time text not null,
  end_time text not null,
  notes text,
  created_at timestamptz default now()
);
alter table public.employee_shifts enable row level security;

-- ===================================================================
-- Table: favorites
-- ===================================================================
create table if not exists public.favorites (
  id uuid default gen_random_uuid() not null primary key,
  client_id uuid not null,
  vehicle_id uuid not null,
  created_at timestamptz default now()
);
alter table public.favorites enable row level security;

-- ===================================================================
-- Table: fines
-- ===================================================================
create table if not exists public.fines (
  id uuid default gen_random_uuid() not null primary key,
  agency_id uuid not null,
  vehicle_id uuid not null,
  fine_date date not null,
  amount numeric not null,
  description text,
  matched_booking_id uuid,
  created_at timestamptz default now()
);
alter table public.fines enable row level security;

-- ===================================================================
-- Table: handovers
-- ===================================================================
create table if not exists public.handovers (
  id uuid default gen_random_uuid() not null primary key,
  booking_id uuid not null,
  type text not null,
  photos jsonb default '[]'::jsonb not null,
  signature_agency text,
  signature_client text,
  completed boolean default false not null,
  created_at timestamptz default now(),
  completed_at timestamptz
);
alter table public.handovers enable row level security;

-- ===================================================================
-- Table: invoice_line_items
-- ===================================================================
create table if not exists public.invoice_line_items (
  id uuid default gen_random_uuid() not null primary key,
  invoice_id uuid not null,
  description text not null,
  booking_id uuid,
  quantity numeric default 1 not null,
  unit_price numeric not null,
  line_total numeric not null
);
alter table public.invoice_line_items enable row level security;

-- ===================================================================
-- Table: invoices
-- ===================================================================
create table if not exists public.invoices (
  id uuid default gen_random_uuid() not null primary key,
  agency_id uuid not null,
  period_month date not null,
  subscription_amount numeric default 150 not null,
  commission_amount numeric default 0 not null,
  total_amount numeric default 0 not null,
  status text default 'pending'::text not null,
  created_at timestamptz default now(),
  invoice_number bigint default nextval('invoices_invoice_number_seq'::regclass) not null,
  tva_amount numeric default 0 not null,
  due_date date,
  paid_at timestamptz,
  pdf_url text,
  cmi_transaction_id text
);
alter table public.invoices enable row level security;

-- ===================================================================
-- Table: job_applications
-- ===================================================================
create table if not exists public.job_applications (
  id uuid default gen_random_uuid() not null primary key,
  job_posting_id uuid not null,
  candidate_name text not null,
  candidate_email text not null,
  candidate_phone text,
  message text,
  cv_path text not null,
  status text default 'nouveau'::text not null,
  created_at timestamptz default now() not null
);
alter table public.job_applications enable row level security;

-- ===================================================================
-- Table: job_postings
-- ===================================================================
create table if not exists public.job_postings (
  id uuid default gen_random_uuid() not null primary key,
  title text not null,
  location text,
  contract_type text,
  description text not null,
  status text default 'open'::text not null,
  created_at timestamptz default now() not null,
  created_by uuid
);
alter table public.job_postings enable row level security;

-- ===================================================================
-- Table: leads
-- ===================================================================
create table if not exists public.leads (
  id uuid default gen_random_uuid() not null primary key,
  type text not null,
  name text,
  email text not null,
  phone text,
  message text,
  created_at timestamptz default now()
);
alter table public.leads enable row level security;

-- ===================================================================
-- Table: loyalty_customers
-- ===================================================================
create table if not exists public.loyalty_customers (
  id uuid default gen_random_uuid() not null primary key,
  agency_id uuid not null,
  customer_name text not null,
  customer_phone text,
  points integer default 0 not null,
  notes text,
  created_at timestamptz default now()
);
alter table public.loyalty_customers enable row level security;

-- ===================================================================
-- Table: mutual_aid_requests
-- ===================================================================
create table if not exists public.mutual_aid_requests (
  id uuid default gen_random_uuid() not null primary key,
  requesting_agency_id uuid not null,
  requesting_agency_name text not null,
  city text not null,
  category text not null,
  start_date date not null,
  end_date date not null,
  notes text,
  status text default 'open'::text not null,
  created_at timestamptz default now()
);
alter table public.mutual_aid_requests enable row level security;

-- ===================================================================
-- Table: referrals
-- ===================================================================
create table if not exists public.referrals (
  id uuid default gen_random_uuid() not null primary key,
  referrer_agency_id uuid not null,
  referred_agency_id uuid not null,
  activated boolean default false not null,
  activated_at timestamptz,
  created_at timestamptz default now()
);
alter table public.referrals enable row level security;

-- ===================================================================
-- Table: reviews
-- ===================================================================
create table if not exists public.reviews (
  id uuid default gen_random_uuid() not null primary key,
  booking_id uuid,
  agency_id uuid not null,
  customer_name text not null,
  rating integer not null,
  comment text,
  created_at timestamptz default now(),
  status text default 'pending'::text not null,
  reject_reason text,
  admin_reply text,
  ai_verdict text,
  ai_reason text,
  ai_checked_at timestamptz
);
alter table public.reviews enable row level security;

-- ===================================================================
-- Table: support_tickets
-- ===================================================================
create table if not exists public.support_tickets (
  id uuid default gen_random_uuid() not null primary key,
  reference text not null,
  source text not null,
  agency_id uuid,
  booking_id uuid,
  contact_name text not null,
  contact_email text,
  contact_phone text,
  subject text not null,
  message text not null,
  status text default 'ouvert'::text not null,
  admin_note text,
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  client_id uuid,
  category text default 'general'::text not null,
  admin_response text,
  admin_response_at timestamptz,
  responded_by uuid
);
alter table public.support_tickets enable row level security;

-- ===================================================================
-- Table: unavailability
-- ===================================================================
create table if not exists public.unavailability (
  id uuid default gen_random_uuid() not null primary key,
  vehicle_id uuid not null,
  start_date date not null,
  end_date date not null,
  reason text,
  created_at timestamptz default now()
);
alter table public.unavailability enable row level security;

-- ===================================================================
-- Table: vehicle_costs
-- ===================================================================
create table if not exists public.vehicle_costs (
  id uuid default gen_random_uuid() not null primary key,
  vehicle_id uuid not null,
  agency_id uuid not null,
  purchase_price numeric,
  monthly_expenses numeric,
  created_at timestamptz default now()
);
alter table public.vehicle_costs enable row level security;

-- ===================================================================
-- Table: vehicle_expenses
-- ===================================================================
create table if not exists public.vehicle_expenses (
  id uuid default gen_random_uuid() not null primary key,
  vehicle_id uuid not null,
  agency_id uuid not null,
  category text not null,
  amount numeric not null,
  expense_date date not null,
  notes text,
  created_at timestamptz default now()
);
alter table public.vehicle_expenses enable row level security;

-- ===================================================================
-- Table: vehicle_maintenance
-- ===================================================================
create table if not exists public.vehicle_maintenance (
  id uuid default gen_random_uuid() not null primary key,
  vehicle_id uuid not null,
  agency_id uuid not null,
  mileage integer,
  insurance_expiry date,
  technical_visit_expiry date,
  vignette_expiry date,
  last_oil_change date,
  notes text,
  updated_at timestamptz default now()
);
alter table public.vehicle_maintenance enable row level security;

-- ===================================================================
-- Table: vehicle_marketplace_listings
-- ===================================================================
create table if not exists public.vehicle_marketplace_listings (
  id uuid default gen_random_uuid() not null primary key,
  vehicle_id uuid not null,
  agency_id uuid not null,
  asking_price numeric not null,
  reason text,
  status text default 'available'::text not null,
  created_at timestamptz default now(),
  buyer_agency_id uuid,
  sold_price numeric,
  sold_at timestamptz,
  reject_reason text
);
alter table public.vehicle_marketplace_listings enable row level security;

-- ===================================================================
-- Table: vehicle_trips
-- ===================================================================
create table if not exists public.vehicle_trips (
  id uuid default gen_random_uuid() not null primary key,
  vehicle_id uuid not null,
  agency_id uuid not null,
  booking_id uuid,
  trip_date date not null,
  start_location text,
  end_location text,
  distance_km numeric,
  notes text,
  created_at timestamptz default now()
);
alter table public.vehicle_trips enable row level security;

-- ===================================================================
-- Table: vehicles
-- ===================================================================
create table if not exists public.vehicles (
  id uuid default gen_random_uuid() not null primary key,
  agency_id uuid not null,
  brand text not null,
  model text not null,
  year integer,
  plate text,
  category text,
  transmission text default 'manuelle'::text,
  fuel text default 'diesel'::text,
  seats integer default 5,
  doors integer default 5,
  air_conditioning boolean default true,
  daily_price numeric,
  deposit numeric,
  photo_url text,
  status text default 'available'::text,
  created_at timestamptz default now(),
  price_per_day numeric default 0 not null,
  photos text[] default '{}'::text[],
  chauffeur_available boolean default false not null,
  chauffeur_price_per_day numeric
);
alter table public.vehicles enable row level security;

-- ===================================================================
-- Table: wallet_transactions
-- ===================================================================
create table if not exists public.wallet_transactions (
  id uuid default gen_random_uuid() not null primary key,
  booking_id uuid not null,
  total_amount numeric not null,
  commission_amount numeric not null,
  agency_amount numeric not null,
  status text default 'en_attente'::text not null,
  confirmation_code text not null,
  paid_at timestamptz,
  released_at timestamptz,
  refunded_at timestamptz,
  refund_reason text,
  refund_amount_client numeric,
  created_at timestamptz default now() not null
);
alter table public.wallet_transactions enable row level security;
