-- ============================================================
-- EXTENSION du module facturation existant
-- (la table invoices existe déjà : agency_id, period_month,
--  subscription_amount, commission_amount, total_amount, status)
-- ============================================================

-- 1) Colonnes manquantes sur invoices
ALTER TABLE invoices ADD COLUMN IF NOT EXISTS invoice_number BIGSERIAL UNIQUE;
ALTER TABLE invoices ADD COLUMN IF NOT EXISTS tva_amount numeric NOT NULL DEFAULT 0;
ALTER TABLE invoices ADD COLUMN IF NOT EXISTS due_date date;
ALTER TABLE invoices ADD COLUMN IF NOT EXISTS paid_at timestamptz;
ALTER TABLE invoices ADD COLUMN IF NOT EXISTS pdf_url text;
ALTER TABLE invoices ADD COLUMN IF NOT EXISTS cmi_transaction_id text;

-- 2) Lignes de détail (une ligne par véhicule/jour commissionné)
CREATE TABLE IF NOT EXISTS invoice_line_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  invoice_id uuid NOT NULL REFERENCES invoices(id) ON DELETE CASCADE,
  description text NOT NULL,
  booking_id uuid REFERENCES bookings(id),
  quantity numeric NOT NULL DEFAULT 1,
  unit_price numeric NOT NULL,
  line_total numeric NOT NULL
);

ALTER TABLE invoice_line_items ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_own_line_items" ON invoice_line_items;
CREATE POLICY "select_own_line_items" ON invoice_line_items FOR SELECT
TO authenticated USING (
  EXISTS (
    SELECT 1 FROM invoices
    JOIN agencies ON agencies.id = invoices.agency_id
    WHERE invoices.id = invoice_line_items.invoice_id AND agencies.owner_id = auth.uid()
  )
);

-- 3) Parrainage (pour abonnement dégressif)
CREATE TABLE IF NOT EXISTS referrals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  referrer_agency_id uuid NOT NULL REFERENCES agencies(id),
  referred_agency_id uuid NOT NULL REFERENCES agencies(id),
  activated boolean NOT NULL DEFAULT false,
  activated_at timestamptz,
  created_at timestamptz DEFAULT now(),
  UNIQUE (referrer_agency_id, referred_agency_id)
);

ALTER TABLE referrals ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_own_referrals" ON referrals;
CREATE POLICY "select_own_referrals" ON referrals FOR SELECT
TO authenticated USING (
  EXISTS (SELECT 1 FROM agencies WHERE agencies.id = referrer_agency_id AND agencies.owner_id = auth.uid())
);

-- 4) Fonction : calcul du taux d'abonnement selon parrainages actifs
CREATE OR REPLACE FUNCTION compute_subscription_rate(p_agency_id uuid)
RETURNS numeric AS $$
DECLARE
  active_referrals int;
BEGIN
  SELECT COUNT(*) INTO active_referrals
  FROM referrals
  WHERE referrer_agency_id = p_agency_id AND activated = true;

  RETURN GREATEST(150 - (LEAST(active_referrals, 5) * 30), 0);
END;
$$ LANGUAGE plpgsql STABLE;

-- 5) Vue publique : masque les agences overdue du comparateur
CREATE OR REPLACE VIEW agencies_public AS
SELECT a.*
FROM agencies a
WHERE NOT EXISTS (
  SELECT 1 FROM invoices i
  WHERE i.agency_id = a.id AND i.status = 'overdue'
);

-- 6) Passage automatique en overdue si due_date dépassée et pending
CREATE OR REPLACE FUNCTION mark_overdue_invoices()
RETURNS void AS $$
BEGIN
  UPDATE invoices
  SET status = 'overdue'
  WHERE status = 'pending'
    AND due_date < CURRENT_DATE
    AND total_amount > 0;
END;
$$ LANGUAGE plpgsql;

SELECT cron.schedule(
  'mark-overdue-invoices',
  '0 4 * * *',
  $$ SELECT mark_overdue_invoices(); $$
);
