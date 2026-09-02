/*
# Add booking source, vehicle/email fields, handovers, and invoices

1. Changes to `bookings`
- Add `vehicle_id` (uuid, FK to vehicles) — the code in /agence/contrat/[id] already
  reads this field but it was never added to the schema.
- Add `customer_email` (text) — same situation, already read by the contract page.
- Add `source` (text, not null, default 'direct') — distinguishes bookings that came
  from the public Twiza comparator ('comparateur', commission applies) from bookings
  the agency entered itself for its own direct clients ('direct', no commission).
  This is required by Twiza's business model: commission only applies to
  comparator-originated reservations.

2. New table `handovers` (état des lieux)
- One row per handover event (départ or retour) for a booking.
- id, booking_id (FK bookings), type ('depart'/'retour')
- photos (jsonb array of {label, url}) — must reach 8 entries before the handover
  can be marked complete.
- signature_agency (text, base64 or storage URL)
- signature_client (text, base64 or storage URL)
- completed (boolean, default false) — the dashboard blocks completion until all
  8 photos and 2 signatures are present.
- created_at, completed_at

3. New table `invoices`
- One row per agency per billing month.
- id, agency_id (FK agencies), period_month (date, first day of the billed month)
- subscription_amount (numeric, default 150) — flat monthly fee in MAD
- commission_amount (numeric) — sum of 30 MAD/day across comparator-sourced
  bookings for that month
- total_amount (numeric)
- status (text, default 'pending') — pending/paid/overdue
- created_at

4. Storage
- New public-read, authenticated-write bucket `handover-photos` for état des lieux photos.

5. Security
- RLS enabled on both new tables, scoped through agency ownership exactly like
  `vehicles` and `bookings`.
- Storage policies scoped to authenticated users for insert/update; public read
  (photos need to be viewable in the printable état des lieux / contract).
*/

-- ---------- bookings: missing fields ----------

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'bookings' AND column_name = 'vehicle_id'
  ) THEN
    ALTER TABLE bookings ADD COLUMN vehicle_id uuid REFERENCES vehicles(id) ON DELETE SET NULL;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'bookings' AND column_name = 'customer_email'
  ) THEN
    ALTER TABLE bookings ADD COLUMN customer_email text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'bookings' AND column_name = 'source'
  ) THEN
    ALTER TABLE bookings ADD COLUMN source text NOT NULL DEFAULT 'direct';
    ALTER TABLE bookings ADD CONSTRAINT bookings_source_check
      CHECK (source IN ('comparateur', 'direct'));
  END IF;
END $$;

-- ---------- handovers ----------

CREATE TABLE IF NOT EXISTS handovers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id uuid NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
  type text NOT NULL CHECK (type IN ('depart', 'retour')),
  photos jsonb NOT NULL DEFAULT '[]'::jsonb,
  signature_agency text,
  signature_client text,
  completed boolean NOT NULL DEFAULT false,
  created_at timestamptz DEFAULT now(),
  completed_at timestamptz,
  UNIQUE (booking_id, type)
);

ALTER TABLE handovers ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_own_handovers" ON handovers;
CREATE POLICY "select_own_handovers" ON handovers FOR SELECT
  TO authenticated USING (
    EXISTS (
      SELECT 1 FROM bookings
      JOIN agencies ON agencies.id = bookings.agency_id
      WHERE bookings.id = handovers.booking_id AND agencies.owner_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "insert_own_handovers" ON handovers;
CREATE POLICY "insert_own_handovers" ON handovers FOR INSERT
  TO authenticated WITH CHECK (
    EXISTS (
      SELECT 1 FROM bookings
      JOIN agencies ON agencies.id = bookings.agency_id
      WHERE bookings.id = handovers.booking_id AND agencies.owner_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "update_own_handovers" ON handovers;
CREATE POLICY "update_own_handovers" ON handovers FOR UPDATE
  TO authenticated USING (
    EXISTS (
      SELECT 1 FROM bookings
      JOIN agencies ON agencies.id = bookings.agency_id
      WHERE bookings.id = handovers.booking_id AND agencies.owner_id = auth.uid()
    )
  ) WITH CHECK (
    EXISTS (
      SELECT 1 FROM bookings
      JOIN agencies ON agencies.id = bookings.agency_id
      WHERE bookings.id = handovers.booking_id AND agencies.owner_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "delete_own_handovers" ON handovers;
CREATE POLICY "delete_own_handovers" ON handovers FOR DELETE
  TO authenticated USING (
    EXISTS (
      SELECT 1 FROM bookings
      JOIN agencies ON agencies.id = bookings.agency_id
      WHERE bookings.id = handovers.booking_id AND agencies.owner_id = auth.uid()
    )
  );

-- ---------- invoices ----------

CREATE TABLE IF NOT EXISTS invoices (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  agency_id uuid NOT NULL REFERENCES agencies(id) ON DELETE CASCADE,
  period_month date NOT NULL,
  subscription_amount numeric NOT NULL DEFAULT 150,
  commission_amount numeric NOT NULL DEFAULT 0,
  total_amount numeric NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'paid', 'overdue')),
  created_at timestamptz DEFAULT now(),
  UNIQUE (agency_id, period_month)
);

ALTER TABLE invoices ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_own_invoices" ON invoices;
CREATE POLICY "select_own_invoices" ON invoices FOR SELECT
  TO authenticated USING (
    EXISTS (SELECT 1 FROM agencies WHERE agencies.id = invoices.agency_id AND agencies.owner_id = auth.uid())
  );

DROP POLICY IF EXISTS "insert_own_invoices" ON invoices;
CREATE POLICY "insert_own_invoices" ON invoices FOR INSERT
  TO authenticated WITH CHECK (
    EXISTS (SELECT 1 FROM agencies WHERE agencies.id = invoices.agency_id AND agencies.owner_id = auth.uid())
  );

DROP POLICY IF EXISTS "update_own_invoices" ON invoices;
CREATE POLICY "update_own_invoices" ON invoices FOR UPDATE
  TO authenticated USING (
    EXISTS (SELECT 1 FROM agencies WHERE agencies.id = invoices.agency_id AND agencies.owner_id = auth.uid())
  ) WITH CHECK (
    EXISTS (SELECT 1 FROM agencies WHERE agencies.id = invoices.agency_id AND agencies.owner_id = auth.uid())
  );

-- ---------- storage bucket for handover photos ----------

INSERT INTO storage.buckets (id, name, public)
VALUES ('handover-photos', 'handover-photos', true)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "handover_photos_public_read" ON storage.objects;
CREATE POLICY "handover_photos_public_read" ON storage.objects FOR SELECT
  TO public USING (bucket_id = 'handover-photos');

DROP POLICY IF EXISTS "handover_photos_authenticated_insert" ON storage.objects;
CREATE POLICY "handover_photos_authenticated_insert" ON storage.objects FOR INSERT
  TO authenticated WITH CHECK (bucket_id = 'handover-photos');

DROP POLICY IF EXISTS "handover_photos_authenticated_delete" ON storage.objects;
CREATE POLICY "handover_photos_authenticated_delete" ON storage.objects FOR DELETE
  TO authenticated USING (bucket_id = 'handover-photos');
