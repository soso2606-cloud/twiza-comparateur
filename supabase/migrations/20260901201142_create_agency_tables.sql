/*
# Create agencies, vehicles, and bookings tables

1. New Tables
- `agencies`: stores agency profiles. Each agency belongs to one authenticated user (owner_id).
  - id (uuid, PK)
  - owner_id (uuid, FK to auth.users, DEFAULT auth.uid())
  - name (text, not null) — agency name
  - city (text, not null) — city where the agency is located
  - phone (text) — contact phone number
  - created_at (timestamptz)
- `vehicles`: cars owned by an agency.
  - id (uuid, PK)
  - agency_id (uuid, FK to agencies ON DELETE CASCADE)
  - brand (text, not null)
  - model (text, not null)
  - year (int, not null)
  - plate (text, not null) — license plate
  - category (text, not null) — Citadine/Berline/SUV/Utilitaire/4x4/Prestige
  - transmission (text, not null) — manuelle/automatique
  - fuel (text, not null) — diesel/essence/hybride/électrique
  - seats (int, not null)
  - price_per_day (numeric, not null) — daily rate in MAD
  - deposit (numeric, not null) — deposit amount in MAD
  - status (text, not null, default 'available') — available/unavailable
  - created_at (timestamptz)
- `bookings`: reservations linked to an agency.
  - id (uuid, PK)
  - agency_id (uuid, FK to agencies ON DELETE CASCADE)
  - customer_name (text, not null)
  - customer_phone (text)
  - start_date (date, not null)
  - end_date (date, not null)
  - total_price (numeric, not null) — total price in MAD
  - status (text, not null, default 'pending') — pending/confirmed/cancelled
  - created_at (timestamptz)

2. Security
- Enable RLS on all three tables.
- agencies: owner-scoped CRUD (owner_id = auth.uid()).
- vehicles: CRUD scoped through agency ownership (EXISTS subquery on agencies).
- bookings: CRUD scoped through agency ownership (EXISTS subquery on agencies).
- All policies restricted TO authenticated (this app has a sign-in screen).
*/

CREATE TABLE IF NOT EXISTS agencies (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  name text NOT NULL,
  city text NOT NULL,
  phone text,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE agencies ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_own_agencies" ON agencies;
CREATE POLICY "select_own_agencies" ON agencies FOR SELECT
  TO authenticated USING (auth.uid() = owner_id);

DROP POLICY IF EXISTS "insert_own_agencies" ON agencies;
CREATE POLICY "insert_own_agencies" ON agencies FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = owner_id);

DROP POLICY IF EXISTS "update_own_agencies" ON agencies;
CREATE POLICY "update_own_agencies" ON agencies FOR UPDATE
  TO authenticated USING (auth.uid() = owner_id) WITH CHECK (auth.uid() = owner_id);

DROP POLICY IF EXISTS "delete_own_agencies" ON agencies;
CREATE POLICY "delete_own_agencies" ON agencies FOR DELETE
  TO authenticated USING (auth.uid() = owner_id);

CREATE TABLE IF NOT EXISTS vehicles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  agency_id uuid NOT NULL REFERENCES agencies(id) ON DELETE CASCADE,
  brand text NOT NULL,
  model text NOT NULL,
  year int NOT NULL,
  plate text NOT NULL,
  category text NOT NULL,
  transmission text NOT NULL,
  fuel text NOT NULL,
  seats int NOT NULL,
  price_per_day numeric NOT NULL,
  deposit numeric NOT NULL,
  status text NOT NULL DEFAULT 'available',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE vehicles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_own_vehicles" ON vehicles;
CREATE POLICY "select_own_vehicles" ON vehicles FOR SELECT
  TO authenticated USING (
    EXISTS (SELECT 1 FROM agencies WHERE agencies.id = vehicles.agency_id AND agencies.owner_id = auth.uid())
  );

DROP POLICY IF EXISTS "insert_own_vehicles" ON vehicles;
CREATE POLICY "insert_own_vehicles" ON vehicles FOR INSERT
  TO authenticated WITH CHECK (
    EXISTS (SELECT 1 FROM agencies WHERE agencies.id = vehicles.agency_id AND agencies.owner_id = auth.uid())
  );

DROP POLICY IF EXISTS "update_own_vehicles" ON vehicles;
CREATE POLICY "update_own_vehicles" ON vehicles FOR UPDATE
  TO authenticated USING (
    EXISTS (SELECT 1 FROM agencies WHERE agencies.id = vehicles.agency_id AND agencies.owner_id = auth.uid())
  ) WITH CHECK (
    EXISTS (SELECT 1 FROM agencies WHERE agencies.id = vehicles.agency_id AND agencies.owner_id = auth.uid())
  );

DROP POLICY IF EXISTS "delete_own_vehicles" ON vehicles;
CREATE POLICY "delete_own_vehicles" ON vehicles FOR DELETE
  TO authenticated USING (
    EXISTS (SELECT 1 FROM agencies WHERE agencies.id = vehicles.agency_id AND agencies.owner_id = auth.uid())
  );

CREATE TABLE IF NOT EXISTS bookings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  agency_id uuid NOT NULL REFERENCES agencies(id) ON DELETE CASCADE,
  customer_name text NOT NULL,
  customer_phone text,
  start_date date NOT NULL,
  end_date date NOT NULL,
  total_price numeric NOT NULL,
  status text NOT NULL DEFAULT 'pending',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_own_bookings" ON bookings;
CREATE POLICY "select_own_bookings" ON bookings FOR SELECT
  TO authenticated USING (
    EXISTS (SELECT 1 FROM agencies WHERE agencies.id = bookings.agency_id AND agencies.owner_id = auth.uid())
  );

DROP POLICY IF EXISTS "insert_own_bookings" ON bookings;
CREATE POLICY "insert_own_bookings" ON bookings FOR INSERT
  TO authenticated WITH CHECK (
    EXISTS (SELECT 1 FROM agencies WHERE agencies.id = bookings.agency_id AND agencies.owner_id = auth.uid())
  );

DROP POLICY IF EXISTS "update_own_bookings" ON bookings;
CREATE POLICY "update_own_bookings" ON bookings FOR UPDATE
  TO authenticated USING (
    EXISTS (SELECT 1 FROM agencies WHERE agencies.id = bookings.agency_id AND agencies.owner_id = auth.uid())
  ) WITH CHECK (
    EXISTS (SELECT 1 FROM agencies WHERE agencies.id = bookings.agency_id AND agencies.owner_id = auth.uid())
  );

DROP POLICY IF EXISTS "delete_own_bookings" ON bookings;
CREATE POLICY "delete_own_bookings" ON bookings FOR DELETE
  TO authenticated USING (
    EXISTS (SELECT 1 FROM agencies WHERE agencies.id = bookings.agency_id AND agencies.owner_id = auth.uid())
  );
