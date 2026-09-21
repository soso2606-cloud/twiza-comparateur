-- ===================================================================
-- FONCTIONS (RPC) — état live au 21 septembre 2026
-- NOTE : release_wallet_funds(uuid) et client_lookup_bookings(text,text)
-- ont été supprimées (doublon dangereux + fuite de données) et ne
-- figurent volontairement pas ci-dessous.
-- ===================================================================

CREATE OR REPLACE FUNCTION public.admin_agencies_overview()
 RETURNS TABLE(agency_id uuid, agency_name text, status text, current_invoice_status text, current_invoice_amount numeric, total_unpaid numeric, is_locked boolean)
 LANGUAGE plpgsql
 SECURITY DEFINER
AS $function$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM admin_users WHERE user_id = auth.uid()) THEN
    RAISE EXCEPTION 'Accès réservé aux administrateurs.';
  END IF;

  RETURN QUERY
  SELECT
    a.id AS agency_id,
    a.name AS agency_name,
    a.status,
    ci.status AS current_invoice_status,
    ci.total_amount AS current_invoice_amount,
    COALESCE(u.total_unpaid, 0) AS total_unpaid,
    COALESCE(u.total_unpaid, 0) > 0 AS is_locked
  FROM agencies a
  LEFT JOIN LATERAL (
    SELECT i.status, i.total_amount
    FROM invoices i
    WHERE i.agency_id = a.id
    ORDER BY i.period_month DESC
    LIMIT 1
  ) ci ON true
  LEFT JOIN (
    SELECT inv.agency_id AS inv_agency_id, SUM(inv.total_amount) AS total_unpaid
    FROM invoices inv
    WHERE inv.status = 'overdue'
    GROUP BY inv.agency_id
  ) u ON u.inv_agency_id = a.id
  ORDER BY a.name;
END;
$function$
;

CREATE OR REPLACE FUNCTION public.admin_all_bookings()
 RETURNS TABLE(id uuid, agency_name text, customer_name text, customer_phone text, customer_email text, start_date date, end_date date, total_price numeric, status text, source text)
 LANGUAGE plpgsql
 SECURITY DEFINER
AS $function$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM admin_users WHERE user_id = auth.uid()) THEN
    RAISE EXCEPTION 'Acces reserve aux administrateurs.';
  END IF;

  RETURN QUERY
  SELECT
    b.id,
    a.name AS agency_name,
    b.customer_name,
    b.customer_phone,
    b.customer_email,
    b.start_date,
    b.end_date,
    b.total_price,
    b.status,
    b.source
  FROM bookings b
  JOIN agencies a ON a.id = b.agency_id
  ORDER BY b.start_date DESC;
END;
$function$
;

CREATE OR REPLACE FUNCTION public.admin_clear_overdue(p_agency_id uuid)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
AS $function$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM admin_users WHERE user_id = auth.uid()) THEN
    RAISE EXCEPTION 'Acces reserve aux administrateurs.';
  END IF;

  UPDATE invoices
  SET status = 'paid', paid_at = now()
  WHERE agency_id = p_agency_id AND status = 'overdue';
END;
$function$
;

CREATE OR REPLACE FUNCTION public.admin_create_job_posting(p_title text, p_location text, p_contract_type text, p_description text)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_id uuid;
begin
  if not exists (select 1 from admin_users where user_id = auth.uid()) then
    raise exception 'Acces reserve aux administrateurs.';
  end if;

  insert into job_postings (title, location, contract_type, description, created_by)
  values (p_title, p_location, p_contract_type, p_description, auth.uid())
  returning id into v_id;

  return v_id;
end;
$function$
;

CREATE OR REPLACE FUNCTION public.admin_dashboard_stats()
 RETURNS TABLE(total_agencies bigint, active_agencies bigint, locked_agencies bigint, cancelled_agencies bigint, mtd_revenue numeric, overdue_count bigint, overdue_amount numeric)
 LANGUAGE plpgsql
 SECURITY DEFINER
AS $function$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM admin_users WHERE user_id = auth.uid()) THEN
    RAISE EXCEPTION 'Accès réservé aux administrateurs.';
  END IF;

  RETURN QUERY
  SELECT
    (SELECT COUNT(*) FROM agencies) AS total_agencies,
    (SELECT COUNT(*) FROM agencies WHERE status = 'active') AS active_agencies,
    (SELECT COUNT(DISTINCT agency_id) FROM invoices WHERE status = 'overdue') AS locked_agencies,
    (SELECT COUNT(*) FROM agencies WHERE status = 'cancelled') AS cancelled_agencies,
    (SELECT COALESCE(SUM(total_amount), 0) FROM invoices
       WHERE period_month = date_trunc('month', CURRENT_DATE)::date) AS mtd_revenue,
    (SELECT COUNT(*) FROM invoices WHERE status = 'overdue') AS overdue_count,
    (SELECT COALESCE(SUM(total_amount), 0) FROM invoices WHERE status = 'overdue') AS overdue_amount;
END;
$function$
;

CREATE OR REPLACE FUNCTION public.admin_delete_job_posting(p_job_id uuid)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
begin
  if not exists (select 1 from admin_users where user_id = auth.uid()) then
    raise exception 'Acces reserve aux administrateurs.';
  end if;

  delete from job_postings where id = p_job_id;
end;
$function$
;

CREATE OR REPLACE FUNCTION public.admin_delete_review(p_review_id uuid)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM admin_users WHERE user_id = auth.uid()) THEN
    RAISE EXCEPTION 'Acces reserve aux administrateurs.';
  END IF;
  DELETE FROM reviews WHERE id = p_review_id;
END;
$function$
;

CREATE OR REPLACE FUNCTION public.admin_disputes_overview()
 RETURNS TABLE(id uuid, reference text, source text, contact_name text, contact_email text, contact_phone text, subject text, message text, status text, category text, created_at timestamp with time zone)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM admin_users WHERE user_id = auth.uid()) THEN
    RAISE EXCEPTION 'Acces reserve aux administrateurs.';
  END IF;
  RETURN QUERY
  SELECT t.id, t.reference, t.source, t.contact_name, t.contact_email, t.contact_phone,
         t.subject, t.message, t.status, t.category, t.created_at
  FROM support_tickets t
  WHERE t.category != 'general'
  ORDER BY t.created_at DESC;
END;
$function$
;

CREATE OR REPLACE FUNCTION public.admin_list_ai_drafts()
 RETURNS TABLE(id uuid, ticket_id uuid, ticket_reference text, ticket_subject text, draft_text text, final_text text, sent boolean, sent_at timestamp with time zone, created_at timestamp with time zone)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
begin
  if not exists (select 1 from admin_users where user_id = auth.uid()) then
    raise exception 'Acces reserve aux administrateurs.';
  end if;

  return query
  select
    d.id, d.ticket_id, t.reference, t.subject,
    d.draft_text, d.final_text, d.sent, d.sent_at, d.created_at
  from ai_draft_responses d
  join support_tickets t on t.id = d.ticket_id
  order by d.created_at desc;
end;
$function$
;

CREATE OR REPLACE FUNCTION public.admin_list_job_applications()
 RETURNS TABLE(id uuid, job_posting_id uuid, job_title text, candidate_name text, candidate_email text, candidate_phone text, message text, cv_path text, status text, created_at timestamp with time zone)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
begin
  if not exists (select 1 from admin_users where user_id = auth.uid()) then
    raise exception 'Acces reserve aux administrateurs.';
  end if;

  return query
  select
    ja.id, ja.job_posting_id, jp.title as job_title,
    ja.candidate_name, ja.candidate_email, ja.candidate_phone,
    ja.message, ja.cv_path, ja.status, ja.created_at
  from job_applications ja
  join job_postings jp on jp.id = ja.job_posting_id
  order by ja.created_at desc;
end;
$function$
;

CREATE OR REPLACE FUNCTION public.admin_list_job_postings()
 RETURNS TABLE(id uuid, title text, location text, contract_type text, description text, status text, created_at timestamp with time zone, applications_count bigint)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
begin
  if not exists (select 1 from admin_users where user_id = auth.uid()) then
    raise exception 'Acces reserve aux administrateurs.';
  end if;

  return query
  select
    jp.id, jp.title, jp.location, jp.contract_type, jp.description, jp.status, jp.created_at,
    count(ja.id) as applications_count
  from job_postings jp
  left join job_applications ja on ja.job_posting_id = jp.id
  group by jp.id
  order by jp.created_at desc;
end;
$function$
;

CREATE OR REPLACE FUNCTION public.admin_log_ai_draft(p_ticket_id uuid, p_draft_text text)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_id uuid;
begin
  if not exists (select 1 from admin_users where user_id = auth.uid()) then
    raise exception 'Acces reserve aux administrateurs.';
  end if;

  insert into ai_draft_responses (ticket_id, draft_text, created_by)
  values (p_ticket_id, p_draft_text, auth.uid())
  returning id into v_id;

  return v_id;
end;
$function$
;

CREATE OR REPLACE FUNCTION public.admin_log_review_ai_check(p_review_id uuid, p_verdict text, p_reason text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
begin
  if not exists (select 1 from admin_users where user_id = auth.uid()) then
    raise exception 'Acces reserve aux administrateurs.';
  end if;

  update reviews
  set ai_verdict = p_verdict,
      ai_reason = p_reason,
      ai_checked_at = now()
  where id = p_review_id;
end;
$function$
;

CREATE OR REPLACE FUNCTION public.admin_marketplace_overview()
 RETURNS TABLE(id uuid, vehicle_id uuid, vehicle_label text, seller_agency_id uuid, seller_agency_name text, buyer_agency_id uuid, buyer_agency_name text, asking_price numeric, sold_price numeric, reason text, status text, created_at timestamp with time zone, sold_at timestamp with time zone)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM admin_users WHERE user_id = auth.uid()) THEN
    RAISE EXCEPTION 'Acces reserve aux administrateurs.';
  END IF;

  RETURN QUERY
  SELECT
    l.id, l.vehicle_id, v.brand || ' ' || v.model,
    l.agency_id, sa.name,
    l.buyer_agency_id, ba.name,
    l.asking_price, l.sold_price, l.reason, l.status,
    l.created_at, l.sold_at
  FROM vehicle_marketplace_listings l
  LEFT JOIN vehicles v ON v.id = l.vehicle_id
  LEFT JOIN agencies sa ON sa.id = l.agency_id
  LEFT JOIN agencies ba ON ba.id = l.buyer_agency_id
  ORDER BY l.created_at DESC;
END;
$function$
;

CREATE OR REPLACE FUNCTION public.admin_network_overview()
 RETURNS TABLE(agency_id uuid, agency_name text, city text, verified boolean, total_vehicles bigint, available_vehicles bigint, rented_vehicles bigint, pending_bookings bigint, oldest_pending_days integer)
 LANGUAGE plpgsql
 SECURITY DEFINER
AS $function$
begin
  if not exists (select 1 from admin_users where user_id = auth.uid()) then
    raise exception 'Accès réservé aux administrateurs.';
  end if;

  return query
  select
    a.id as agency_id,
    a.name as agency_name,
    a.city,
    coalesce(a.verified, false) as verified,
    coalesce(v.total_vehicles, 0) as total_vehicles,
    coalesce(v.total_vehicles, 0) - coalesce(r.rented_vehicles, 0) as available_vehicles,
    coalesce(r.rented_vehicles, 0) as rented_vehicles,
    coalesce(p.pending_bookings, 0) as pending_bookings,
    p.oldest_pending_days
  from agencies a
  left join (
    select veh.agency_id as veh_agency_id, count(*) as total_vehicles
    from vehicles veh
    group by veh.agency_id
  ) v on v.veh_agency_id = a.id
  left join (
    select bk.agency_id as bk_agency_id, count(distinct bk.vehicle_id) as rented_vehicles
    from bookings bk
    where bk.status = 'confirmed'
      and current_date between bk.start_date and bk.end_date
    group by bk.agency_id
  ) r on r.bk_agency_id = a.id
  left join (
    select
      bk2.agency_id as bk2_agency_id,
      count(*) as pending_bookings,
      extract(day from now() - min(bk2.created_at))::int as oldest_pending_days
    from bookings bk2
    where bk2.status = 'pending'
    group by bk2.agency_id
  ) p on p.bk2_agency_id = a.id
  order by a.name;
end;
$function$
;

CREATE OR REPLACE FUNCTION public.admin_pending_blacklist()
 RETURNS SETOF blacklist_entries
 LANGUAGE plpgsql
 SECURITY DEFINER
AS $function$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM admin_users WHERE user_id = auth.uid()) THEN
    RAISE EXCEPTION 'Accès réservé aux administrateurs.';
  END IF;

  RETURN QUERY
  SELECT * FROM blacklist_entries
  WHERE status = 'pending'
  ORDER BY created_at ASC;
END;
$function$
;

CREATE OR REPLACE FUNCTION public.admin_refund_no_show(p_booking_id uuid, p_refund_amount_client numeric, p_reason text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
begin
  if not exists (select 1 from admin_users where user_id = auth.uid()) then
    raise exception 'Acces reserve aux administrateurs.';
  end if;

  update wallet_transactions
  set status = 'rembourse',
      refunded_at = now(),
      refund_reason = p_reason,
      refund_amount_client = p_refund_amount_client
  where booking_id = p_booking_id;
end;
$function$
;

CREATE OR REPLACE FUNCTION public.admin_reply_review(p_review_id uuid, p_reply text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM admin_users WHERE user_id = auth.uid()) THEN
    RAISE EXCEPTION 'Acces reserve aux administrateurs.';
  END IF;
  UPDATE reviews SET admin_reply = p_reply WHERE id = p_review_id;
END;
$function$
;

CREATE OR REPLACE FUNCTION public.admin_review_blacklist(entry_id uuid, new_status text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
AS $function$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM admin_users WHERE user_id = auth.uid()) THEN
    RAISE EXCEPTION 'Accès réservé aux administrateurs.';
  END IF;

  IF new_status NOT IN ('approved', 'rejected') THEN
    RAISE EXCEPTION 'Statut invalide : % (attendu approved ou rejected)', new_status;
  END IF;

  UPDATE blacklist_entries SET status = new_status WHERE id = entry_id;
END;
$function$
;

CREATE OR REPLACE FUNCTION public.admin_review_marketplace_listing(p_listing_id uuid, p_status text, p_reason text DEFAULT NULL::text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM admin_users WHERE user_id = auth.uid()) THEN
    RAISE EXCEPTION 'Acces reserve aux administrateurs.';
  END IF;
  IF p_status NOT IN ('available', 'rejected') THEN
    RAISE EXCEPTION 'Statut invalide.';
  END IF;
  UPDATE vehicle_marketplace_listings
  SET status = p_status, reject_reason = p_reason
  WHERE id = p_listing_id;
END;
$function$
;

CREATE OR REPLACE FUNCTION public.admin_review_review(p_review_id uuid, p_status text, p_reason text DEFAULT NULL::text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM admin_users WHERE user_id = auth.uid()) THEN
    RAISE EXCEPTION 'Acces reserve aux administrateurs.';
  END IF;
  UPDATE reviews SET status = p_status, reject_reason = p_reason WHERE id = p_review_id;
END;
$function$
;

CREATE OR REPLACE FUNCTION public.admin_review_verification_doc(p_doc_id uuid, p_status text, p_reason text DEFAULT NULL::text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
AS $function$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM admin_users WHERE user_id = auth.uid()) THEN
    RAISE EXCEPTION 'Acces reserve aux administrateurs.';
  END IF;

  IF p_status NOT IN ('approved', 'rejected') THEN
    RAISE EXCEPTION 'Statut invalide : %', p_status;
  END IF;

  UPDATE agency_verification_documents
  SET status = p_status, reject_reason = p_reason, reviewed_at = now()
  WHERE id = p_doc_id;
END;
$function$
;

CREATE OR REPLACE FUNCTION public.admin_reviews_overview()
 RETURNS TABLE(id uuid, agency_id uuid, agency_name text, customer_name text, rating integer, comment text, status text, reject_reason text, admin_reply text, created_at timestamp with time zone)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM admin_users WHERE user_id = auth.uid()) THEN
    RAISE EXCEPTION 'Acces reserve aux administrateurs.';
  END IF;
  RETURN QUERY
  SELECT r.id, r.agency_id, a.name, r.customer_name, r.rating, r.comment, r.status, r.reject_reason, r.admin_reply, r.created_at
  FROM reviews r LEFT JOIN agencies a ON a.id = r.agency_id
  ORDER BY r.created_at DESC;
END;
$function$
;

CREATE OR REPLACE FUNCTION public.admin_send_ticket_response(p_ticket_id uuid, p_response_text text, p_draft_id uuid DEFAULT NULL::uuid)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
begin
  if not exists (select 1 from admin_users where user_id = auth.uid()) then
    raise exception 'Acces reserve aux administrateurs.';
  end if;

  update support_tickets
  set admin_response = p_response_text,
      admin_response_at = now(),
      responded_by = auth.uid(),
      status = case when status = 'ouvert' then 'en_cours' else status end
  where id = p_ticket_id;

  if p_draft_id is not null then
    update ai_draft_responses
    set sent = true,
        sent_at = now(),
        final_text = p_response_text
    where id = p_draft_id;
  end if;
end;
$function$
;

CREATE OR REPLACE FUNCTION public.admin_set_agency_verified(p_agency_id uuid, p_verified boolean)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
AS $function$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM admin_users WHERE user_id = auth.uid()) THEN
    RAISE EXCEPTION 'Acces reserve aux administrateurs.';
  END IF;

  UPDATE agencies
  SET verified = p_verified, verified_at = CASE WHEN p_verified THEN now() ELSE NULL END
  WHERE id = p_agency_id;
END;
$function$
;

CREATE OR REPLACE FUNCTION public.admin_support_tickets()
 RETURNS SETOF support_tickets
 LANGUAGE plpgsql
 SECURITY DEFINER
AS $function$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM admin_users WHERE user_id = auth.uid()) THEN
    RAISE EXCEPTION 'Acces reserve aux administrateurs.';
  END IF;

  RETURN QUERY
  SELECT * FROM support_tickets ORDER BY created_at DESC;
END;
$function$
;

CREATE OR REPLACE FUNCTION public.admin_update_application_status(p_application_id uuid, p_status text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
begin
  if not exists (select 1 from admin_users where user_id = auth.uid()) then
    raise exception 'Acces reserve aux administrateurs.';
  end if;

  update job_applications
  set status = p_status
  where id = p_application_id;
end;
$function$
;

CREATE OR REPLACE FUNCTION public.admin_update_job_posting(p_job_id uuid, p_title text, p_location text, p_contract_type text, p_description text, p_status text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
begin
  if not exists (select 1 from admin_users where user_id = auth.uid()) then
    raise exception 'Acces reserve aux administrateurs.';
  end if;

  update job_postings
  set title = p_title,
      location = p_location,
      contract_type = p_contract_type,
      description = p_description,
      status = p_status
  where id = p_job_id;
end;
$function$
;

CREATE OR REPLACE FUNCTION public.admin_update_ticket_status(p_ticket_id uuid, p_status text, p_note text DEFAULT NULL::text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
AS $function$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM admin_users WHERE user_id = auth.uid()) THEN
    RAISE EXCEPTION 'Acces reserve aux administrateurs.';
  END IF;

  IF p_status NOT IN ('ouvert', 'en_cours', 'resolu') THEN
    RAISE EXCEPTION 'Statut invalide : %', p_status;
  END IF;

  UPDATE support_tickets
  SET status = p_status, admin_note = COALESCE(p_note, admin_note), updated_at = now()
  WHERE id = p_ticket_id;
END;
$function$
;

CREATE OR REPLACE FUNCTION public.admin_verification_overview()
 RETURNS TABLE(agency_id uuid, agency_name text, verified boolean, doc_id uuid, doc_type text, file_url text, status text, reject_reason text)
 LANGUAGE plpgsql
 SECURITY DEFINER
AS $function$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM admin_users WHERE user_id = auth.uid()) THEN
    RAISE EXCEPTION 'Acces reserve aux administrateurs.';
  END IF;

  RETURN QUERY
  SELECT
    a.id AS agency_id,
    a.name AS agency_name,
    a.verified,
    d.id AS doc_id,
    d.doc_type,
    d.file_url,
    d.status,
    d.reject_reason
  FROM agencies a
  JOIN agency_verification_documents d ON d.agency_id = a.id
  ORDER BY a.name, d.doc_type;
END;
$function$
;

CREATE OR REPLACE FUNCTION public.admin_wallet_overview()
 RETURNS TABLE(id uuid, booking_id uuid, agency_name text, customer_name text, total_amount numeric, commission_amount numeric, agency_amount numeric, status text, confirmation_code text, paid_at timestamp with time zone, released_at timestamp with time zone, refunded_at timestamp with time zone)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
begin
  if not exists (select 1 from admin_users where user_id = auth.uid()) then
    raise exception 'Acces reserve aux administrateurs.';
  end if;

  return query
  select
    w.id, w.booking_id, a.name, b.customer_name,
    w.total_amount, w.commission_amount, w.agency_amount,
    w.status, w.confirmation_code, w.paid_at, w.released_at, w.refunded_at
  from wallet_transactions w
  join bookings b on b.id = w.booking_id
  join agencies a on a.id = b.agency_id
  order by w.created_at desc;
end;
$function$
;

CREATE OR REPLACE FUNCTION public.agence_release_wallet_funds(p_booking_id uuid, p_code text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_agency_id uuid;
  v_stored_code text;
  v_status text;
begin
  select agency_id into v_agency_id from bookings where id = p_booking_id;

  if v_agency_id is null then
    raise exception 'Réservation introuvable.';
  end if;

  if not (
    exists (select 1 from admin_users where user_id = auth.uid())
    or exists (select 1 from agencies where id = v_agency_id and owner_id = auth.uid())
  ) then
    raise exception 'Accès non autorisé.';
  end if;

  select confirmation_code, status into v_stored_code, v_status
  from wallet_transactions
  where booking_id = p_booking_id;

  if v_stored_code is null then
    raise exception 'Aucun paiement enregistré pour cette réservation.';
  end if;

  if v_status = 'debloque' then
    return;
  end if;

  if v_stored_code <> trim(p_code) then
    raise exception 'Code de confirmation incorrect.';
  end if;

  update wallet_transactions
  set status = 'debloque',
      released_at = now()
  where booking_id = p_booking_id;
end;
$function$
;

CREATE OR REPLACE FUNCTION public.agency_is_locked(p_agency_id uuid)
 RETURNS boolean
 LANGUAGE plpgsql
 STABLE
AS $function$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM invoices
    WHERE agency_id = p_agency_id AND status = 'overdue'
  );
END;
$function$
;

CREATE OR REPLACE FUNCTION public.compute_subscription_rate(p_agency_id uuid)
 RETURNS numeric
 LANGUAGE plpgsql
 STABLE
AS $function$
DECLARE
  active_referrals int;
BEGIN
  SELECT COUNT(*) INTO active_referrals
  FROM referrals
  WHERE referrer_agency_id = p_agency_id AND activated = true;

  RETURN GREATEST(150 - (LEAST(active_referrals, 5) * 30), 0);
END;
$function$
;

CREATE OR REPLACE FUNCTION public.distance_km(lat1 numeric, lon1 numeric, lat2 numeric, lon2 numeric)
 RETURNS numeric
 LANGUAGE plpgsql
 IMMUTABLE
AS $function$
DECLARE
  r numeric := 6371;
  dlat numeric;
  dlon numeric;
  a numeric;
  c numeric;
BEGIN
  IF lat1 IS NULL OR lon1 IS NULL OR lat2 IS NULL OR lon2 IS NULL THEN
    RETURN NULL;
  END IF;
  dlat := radians(lat2 - lat1);
  dlon := radians(lon2 - lon1);
  a := sin(dlat / 2) * sin(dlat / 2) +
       cos(radians(lat1)) * cos(radians(lat2)) * sin(dlon / 2) * sin(dlon / 2);
  c := 2 * atan2(sqrt(a), sqrt(1 - a));
  RETURN r * c;
END;
$function$
;

CREATE OR REPLACE FUNCTION public.generate_ticket_reference()
 RETURNS text
 LANGUAGE plpgsql
AS $function$
DECLARE
  new_ref text;
  exists_already boolean;
BEGIN
  LOOP
    new_ref := 'TWZ-' || floor(random() * 9000 + 1000)::int;
    SELECT EXISTS(SELECT 1 FROM support_tickets WHERE reference = new_ref) INTO exists_already;
    EXIT WHEN NOT exists_already;
  END LOOP;
  RETURN new_ref;
END;
$function$
;

CREATE OR REPLACE FUNCTION public.get_agency_access_status(p_agency_id uuid)
 RETURNS TABLE(locked boolean, cancelled boolean, amount_due numeric)
 LANGUAGE plpgsql
 STABLE
AS $function$
BEGIN
  RETURN QUERY
  SELECT
    agency_is_locked(p_agency_id) AS locked,
    (SELECT status = 'cancelled' FROM agencies WHERE id = p_agency_id) AS cancelled,
    COALESCE((
      SELECT SUM(total_amount) FROM invoices
      WHERE agency_id = p_agency_id AND status IN ('pending', 'overdue')
    ), 0) AS amount_due;
END;
$function$
;

CREATE OR REPLACE FUNCTION public.is_admin()
 RETURNS boolean
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
AS $function$
BEGIN
  RETURN EXISTS (SELECT 1 FROM admin_users WHERE user_id = auth.uid());
END;
$function$
;

CREATE OR REPLACE FUNCTION public.mark_overdue_invoices()
 RETURNS void
 LANGUAGE plpgsql
AS $function$
BEGIN
  UPDATE invoices
  SET status = 'overdue'
  WHERE status = 'pending'
    AND due_date < CURRENT_DATE
    AND total_amount > 0;
END;
$function$
;

CREATE OR REPLACE FUNCTION public.my_bookings()
 RETURNS TABLE(id uuid, agency_id uuid, agency_name text, start_date date, end_date date, total_price numeric, status text)
 LANGUAGE plpgsql
 SECURITY DEFINER
AS $function$
DECLARE
  my_email text;
BEGIN
  SELECT email INTO my_email FROM auth.users WHERE auth.users.id = auth.uid();

  RETURN QUERY
  SELECT
    b.id,
    a.id AS agency_id,
    a.name AS agency_name,
    b.start_date,
    b.end_date,
    b.total_price,
    b.status
  FROM bookings b
  JOIN agencies a ON a.id = b.agency_id
  WHERE b.customer_email = my_email
  ORDER BY b.start_date DESC;
END;
$function$
;

CREATE OR REPLACE FUNCTION public.my_favorites()
 RETURNS TABLE(favorite_id uuid, vehicle_id uuid, brand text, model text, price_per_day numeric, photos text[], agency_name text, agency_city text)
 LANGUAGE sql
 STABLE SECURITY DEFINER
AS $function$
  SELECT
    f.id,
    v.id,
    v.brand,
    v.model,
    v.price_per_day,
    v.photos,
    a.name,
    a.city
  FROM favorites f
  JOIN vehicles v ON v.id = f.vehicle_id
  JOIN agencies a ON a.id = v.agency_id
  WHERE f.client_id = auth.uid()
  ORDER BY f.created_at DESC;
$function$
;

CREATE OR REPLACE FUNCTION public.my_points_summary()
 RETURNS TABLE(total_points integer, booking_id uuid, agency_name text, points integer, earned_at date)
 LANGUAGE plpgsql
 SECURITY DEFINER
AS $function$
DECLARE
  my_email text;
BEGIN
  SELECT email INTO my_email FROM clients WHERE id = auth.uid();

  RETURN QUERY
  SELECT
    (SELECT COALESCE(SUM(FLOOR(b2.total_price / 10)), 0)::integer
       FROM bookings b2
       WHERE b2.customer_email = my_email AND b2.status = 'confirmed'),
    b.id,
    a.name,
    FLOOR(b.total_price / 10)::integer,
    b.start_date
  FROM bookings b
  JOIN agencies a ON a.id = b.agency_id
  WHERE b.customer_email = my_email AND b.status = 'confirmed'
  ORDER BY b.start_date DESC;
END;
$function$
;

CREATE OR REPLACE FUNCTION public.nearby_available_vehicles(p_agency_id uuid, p_radius_km numeric DEFAULT 2)
 RETURNS TABLE(vehicle_id uuid, brand text, model text, category text, agency_id uuid, agency_name text, agency_phone text, distance_km numeric)
 LANGUAGE plpgsql
AS $function$
DECLARE
  my_lat numeric;
  my_lon numeric;
BEGIN
  SELECT latitude, longitude INTO my_lat, my_lon FROM agencies WHERE id = p_agency_id;

  IF my_lat IS NULL OR my_lon IS NULL THEN
    RAISE EXCEPTION 'Votre agence n''a pas encore de position GPS enregistree.';
  END IF;

  RETURN QUERY
  SELECT
    v.id,
    v.brand,
    v.model,
    v.category,
    a.id,
    a.name,
    a.phone,
    distance_km(my_lat, my_lon, a.latitude, a.longitude)
  FROM vehicles v
  JOIN agencies a ON a.id = v.agency_id
  WHERE v.status = 'available'
    AND a.id != p_agency_id
    AND a.status = 'active'
    AND distance_km(my_lat, my_lon, a.latitude, a.longitude) <= p_radius_km
  ORDER BY distance_km(my_lat, my_lon, a.latitude, a.longitude) ASC;
END;
$function$
;

CREATE OR REPLACE FUNCTION public.public_booked_vehicle_ids(p_start date, p_end date)
 RETURNS SETOF uuid
 LANGUAGE sql
 STABLE SECURITY DEFINER
AS $function$
  SELECT b.vehicle_id
  FROM bookings b
  WHERE b.status IN ('pending', 'confirmed')
    AND b.vehicle_id IS NOT NULL
    AND b.start_date <= p_end
    AND b.end_date >= p_start;
$function$
;

CREATE OR REPLACE FUNCTION public.rls_auto_enable()
 RETURNS event_trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'pg_catalog'
AS $function$
DECLARE
  cmd record;
BEGIN
  FOR cmd IN
    SELECT *
    FROM pg_event_trigger_ddl_commands()
    WHERE command_tag IN ('CREATE TABLE', 'CREATE TABLE AS', 'SELECT INTO')
      AND object_type IN ('table','partitioned table')
  LOOP
     IF cmd.schema_name IS NOT NULL AND cmd.schema_name IN ('public') AND cmd.schema_name NOT IN ('pg_catalog','information_schema') AND cmd.schema_name NOT LIKE 'pg_toast%' AND cmd.schema_name NOT LIKE 'pg_temp%' THEN
      BEGIN
        EXECUTE format('alter table if exists %s enable row level security', cmd.object_identity);
        RAISE LOG 'rls_auto_enable: enabled RLS on %', cmd.object_identity;
      EXCEPTION
        WHEN OTHERS THEN
          RAISE LOG 'rls_auto_enable: failed to enable RLS on %', cmd.object_identity;
      END;
     ELSE
        RAISE LOG 'rls_auto_enable: skip % (either system schema or not in enforced list: %.)', cmd.object_identity, cmd.schema_name;
     END IF;
  END LOOP;
END;
$function$
;

CREATE OR REPLACE FUNCTION public.simulate_client_payment(p_booking_id uuid)
 RETURNS TABLE(confirmation_code text, commission_amount numeric, agency_amount numeric)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_booking record;
  v_days integer;
  v_commission numeric;
  v_agency_amount numeric;
  v_code text;
begin
  select * into v_booking from bookings where id = p_booking_id;

  if v_booking is null then
    raise exception 'Réservation introuvable.';
  end if;

  if v_booking.client_id is distinct from auth.uid()
     and not exists (select 1 from admin_users where user_id = auth.uid()) then
    raise exception 'Vous ne pouvez payer que vos propres réservations.';
  end if;

  v_days := greatest(1, (v_booking.end_date::date - v_booking.start_date::date));
  v_commission := 30 * v_days;
  v_agency_amount := v_booking.total_price - v_commission;
  v_code := lpad(floor(random() * 1000000)::text, 6, '0');

  insert into wallet_transactions (
    booking_id, total_amount, commission_amount, agency_amount,
    status, confirmation_code, paid_at
  )
  values (
    p_booking_id, v_booking.total_price, v_commission, v_agency_amount,
    'bloque', v_code, now()
  )
  on conflict (booking_id) do update
    set status = 'bloque',
        confirmation_code = v_code,
        paid_at = now();

  return query select v_code, v_commission, v_agency_amount;
end;
$function$
;

CREATE OR REPLACE FUNCTION public.track_ticket(p_reference text)
 RETURNS TABLE(reference text, subject text, status text, created_at timestamp with time zone, updated_at timestamp with time zone)
 LANGUAGE plpgsql
 SECURITY DEFINER
AS $function$
BEGIN
  RETURN QUERY
  SELECT t.reference, t.subject, t.status, t.created_at, t.updated_at
  FROM support_tickets t
  WHERE t.reference = p_reference;
END;
$function$
;

CREATE OR REPLACE FUNCTION public.vehicle_profitability(p_agency_id uuid)
 RETURNS TABLE(vehicle_id uuid, brand text, model text, mileage integer, total_revenue numeric, total_expenses numeric, net_profit numeric, profit_per_1000km numeric)
 LANGUAGE plpgsql
 SECURITY DEFINER
AS $function$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM agencies WHERE id = p_agency_id AND owner_id = auth.uid()) THEN
    RAISE EXCEPTION 'Acces non autorise.';
  END IF;

  RETURN QUERY
  SELECT
    v.id,
    v.brand,
    v.model,
    COALESCE(m.mileage, 0),
    COALESCE(rev.total, 0) AS total_revenue,
    COALESCE(exp.total, 0) AS total_expenses,
    COALESCE(rev.total, 0) - COALESCE(exp.total, 0) AS net_profit,
    CASE
      WHEN COALESCE(m.mileage, 0) > 0
      THEN ROUND(((COALESCE(rev.total, 0) - COALESCE(exp.total, 0)) / m.mileage) * 1000, 2)
      ELSE NULL
    END AS profit_per_1000km
  FROM vehicles v
  LEFT JOIN vehicle_maintenance m ON m.vehicle_id = v.id
  LEFT JOIN (
    SELECT b.vehicle_id, SUM(b.total_price) AS total
    FROM bookings b
    WHERE b.status = 'confirmed'
    GROUP BY b.vehicle_id
  ) rev ON rev.vehicle_id = v.id
  LEFT JOIN (
    SELECT ve.vehicle_id, SUM(ve.amount) AS total
    FROM vehicle_expenses ve
    GROUP BY ve.vehicle_id
  ) exp ON exp.vehicle_id = v.id
  WHERE v.agency_id = p_agency_id;
END;
$function$
;
