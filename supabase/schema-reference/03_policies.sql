-- ===================================================================
-- RÈGLES DE SÉCURITÉ (RLS) — état live au 21 septembre 2026,
-- après le nettoyage de sécurité du 21/09/2026 (voir aussi 04_storage.sql).
-- ===================================================================

-- === admin_users ===
create policy "select_own_admin_row" on public.admin_users
  for select to authenticated
  using (auth.uid() = user_id);

-- === agencies ===
create policy "admin_full_access_agencies" on public.agencies
  for all to authenticated
  using (is_admin()) with check (is_admin());
create policy "agence_insert" on public.agencies
  for insert to authenticated
  with check (owner_id = auth.uid());
create policy "agence_select" on public.agencies
  for select
  using (auth.uid() = owner_id);
create policy "agence_update" on public.agencies
  for update
  using (auth.uid() = owner_id);

-- === agency_branches ===
create policy "agence_full_access_own_branches" on public.agency_branches
  for all to authenticated
  using (exists (select 1 from agencies where agencies.id = agency_branches.agency_id and agencies.owner_id = auth.uid()))
  with check (exists (select 1 from agencies where agencies.id = agency_branches.agency_id and agencies.owner_id = auth.uid()));

-- === agency_documents ===
create policy "select_own_agency_documents" on public.agency_documents
  for select to authenticated
  using (exists (select 1 from agencies where agencies.id = agency_documents.agency_id and agencies.owner_id = auth.uid()));
create policy "insert_own_agency_documents" on public.agency_documents
  for insert to authenticated
  with check (exists (select 1 from agencies where agencies.id = agency_documents.agency_id and agencies.owner_id = auth.uid()));
create policy "delete_own_agency_documents" on public.agency_documents
  for delete to authenticated
  using (exists (select 1 from agencies where agencies.id = agency_documents.agency_id and agencies.owner_id = auth.uid()));

-- === agency_verification_documents ===
create policy "select_own_verification_docs" on public.agency_verification_documents
  for select to authenticated
  using (exists (select 1 from agencies where agencies.id = agency_verification_documents.agency_id and agencies.owner_id = auth.uid()));
create policy "upsert_own_verification_docs" on public.agency_verification_documents
  for insert to authenticated
  with check (exists (select 1 from agencies where agencies.id = agency_verification_documents.agency_id and agencies.owner_id = auth.uid()));
create policy "update_own_verification_docs" on public.agency_verification_documents
  for update to authenticated
  using (exists (select 1 from agencies where agencies.id = agency_verification_documents.agency_id and agencies.owner_id = auth.uid()) and status = 'pending')
  with check (exists (select 1 from agencies where agencies.id = agency_verification_documents.agency_id and agencies.owner_id = auth.uid()));

-- === blacklist_entries ===
create policy "insert_own_blacklist" on public.blacklist_entries
  for insert to authenticated
  with check (exists (select 1 from agencies where agencies.id = blacklist_entries.reporting_agency_id and agencies.owner_id = auth.uid()));
create policy "select_approved_blacklist" on public.blacklist_entries
  for select to authenticated
  using (status = 'approved');
create policy "select_own_reported_blacklist" on public.blacklist_entries
  for select to authenticated
  using (exists (select 1 from agencies where agencies.id = blacklist_entries.reporting_agency_id and agencies.owner_id = auth.uid()));

-- === bookings ===
create policy "bookings_all" on public.bookings
  for all
  using (agency_id in (select agencies.id from agencies where agencies.owner_id = auth.uid()));
create policy "insert_own_client_booking" on public.bookings
  for insert to authenticated
  with check (client_id = auth.uid());
create policy "select_own_client_booking" on public.bookings
  for select to authenticated
  using (client_id = auth.uid());

-- === clients ===
create policy "insert_own_client_profile" on public.clients
  for insert to authenticated
  with check (auth.uid() = id);
create policy "select_own_client_profile" on public.clients
  for select to authenticated
  using (auth.uid() = id);
create policy "update_own_client_profile" on public.clients
  for update to authenticated
  using (auth.uid() = id);

-- === customer_identity_docs ===
create policy "insert_own_identity_docs" on public.customer_identity_docs
  for insert to authenticated
  with check (exists (select 1 from agencies where agencies.id = customer_identity_docs.agency_id and agencies.owner_id = auth.uid()));
create policy "select_own_identity_docs" on public.customer_identity_docs
  for select to authenticated
  using (exists (select 1 from agencies where agencies.id = customer_identity_docs.agency_id and agencies.owner_id = auth.uid()));

-- === employee_shifts ===
create policy "agence_full_access_own_shifts" on public.employee_shifts
  for all to authenticated
  using (exists (select 1 from agencies where agencies.id = employee_shifts.agency_id and agencies.owner_id = auth.uid()))
  with check (exists (select 1 from agencies where agencies.id = employee_shifts.agency_id and agencies.owner_id = auth.uid()));

-- === favorites ===
create policy "delete_own_favorites" on public.favorites
  for delete to authenticated
  using (client_id = auth.uid());
create policy "insert_own_favorites" on public.favorites
  for insert to authenticated
  with check (client_id = auth.uid());
create policy "select_own_favorites" on public.favorites
  for select to authenticated
  using (client_id = auth.uid());

-- === fines ===
create policy "agence_full_access_own_fines" on public.fines
  for all to authenticated
  using (exists (select 1 from agencies where agencies.id = fines.agency_id and agencies.owner_id = auth.uid()))
  with check (exists (select 1 from agencies where agencies.id = fines.agency_id and agencies.owner_id = auth.uid()));

-- === handovers ===
create policy "select_own_handovers" on public.handovers
  for select to authenticated
  using (exists (select 1 from bookings join agencies on agencies.id = bookings.agency_id where bookings.id = handovers.booking_id and agencies.owner_id = auth.uid()));
create policy "insert_own_handovers" on public.handovers
  for insert to authenticated
  with check (exists (select 1 from bookings join agencies on agencies.id = bookings.agency_id where bookings.id = handovers.booking_id and agencies.owner_id = auth.uid()));
create policy "update_own_handovers" on public.handovers
  for update to authenticated
  using (exists (select 1 from bookings join agencies on agencies.id = bookings.agency_id where bookings.id = handovers.booking_id and agencies.owner_id = auth.uid()))
  with check (exists (select 1 from bookings join agencies on agencies.id = bookings.agency_id where bookings.id = handovers.booking_id and agencies.owner_id = auth.uid()));
create policy "delete_own_handovers" on public.handovers
  for delete to authenticated
  using (exists (select 1 from bookings join agencies on agencies.id = bookings.agency_id where bookings.id = handovers.booking_id and agencies.owner_id = auth.uid()));

-- === invoice_line_items ===
create policy "select_own_line_items" on public.invoice_line_items
  for select to authenticated
  using (exists (select 1 from invoices join agencies on agencies.id = invoices.agency_id where invoices.id = invoice_line_items.invoice_id and agencies.owner_id = auth.uid()));

-- === invoices ===
create policy "admin_full_access_invoices" on public.invoices
  for all to authenticated
  using (is_admin()) with check (is_admin());
create policy "select_own_invoices" on public.invoices
  for select to authenticated
  using (exists (select 1 from agencies where agencies.id = invoices.agency_id and agencies.owner_id = auth.uid()));
create policy "insert_own_invoices" on public.invoices
  for insert to authenticated
  with check (exists (select 1 from agencies where agencies.id = invoices.agency_id and agencies.owner_id = auth.uid()));
create policy "update_own_invoices" on public.invoices
  for update to authenticated
  using (exists (select 1 from agencies where agencies.id = invoices.agency_id and agencies.owner_id = auth.uid()))
  with check (exists (select 1 from agencies where agencies.id = invoices.agency_id and agencies.owner_id = auth.uid()));

-- === job_applications ===
create policy "job_applications_public_insert" on public.job_applications
  for insert to public
  with check (true);

-- === job_postings ===
create policy "job_postings_public_read" on public.job_postings
  for select to public
  using (status = 'open');

-- === leads ===
create policy "insert_lead_public" on public.leads
  for insert to anon, authenticated
  with check (true);
create policy "select_leads_admin" on public.leads
  for select to authenticated
  using (exists (select 1 from admin_users where admin_users.user_id = auth.uid()));

-- === loyalty_customers ===
create policy "agence_full_access_own_loyalty" on public.loyalty_customers
  for all to authenticated
  using (exists (select 1 from agencies where agencies.id = loyalty_customers.agency_id and agencies.owner_id = auth.uid()))
  with check (exists (select 1 from agencies where agencies.id = loyalty_customers.agency_id and agencies.owner_id = auth.uid()));

-- === mutual_aid_requests ===
create policy "insert_own_mutual_aid" on public.mutual_aid_requests
  for insert to authenticated
  with check (exists (select 1 from agencies where agencies.id = mutual_aid_requests.requesting_agency_id and agencies.owner_id = auth.uid()));
create policy "select_all_mutual_aid" on public.mutual_aid_requests
  for select to authenticated
  using (true);
create policy "update_own_mutual_aid" on public.mutual_aid_requests
  for update to authenticated
  using (exists (select 1 from agencies where agencies.id = mutual_aid_requests.requesting_agency_id and agencies.owner_id = auth.uid()))
  with check (exists (select 1 from agencies where agencies.id = mutual_aid_requests.requesting_agency_id and agencies.owner_id = auth.uid()));

-- === referrals ===
create policy "select_own_referrals" on public.referrals
  for select to authenticated
  using (exists (select 1 from agencies where agencies.id = referrals.referrer_agency_id and agencies.owner_id = auth.uid()));

-- === reviews ===
-- NOTE : laissé volontairement ouvert (formulaire d'avis public) — voir
-- point de vigilance en bas de fichier : pas de vérification "un avis par
-- réservation", à surveiller si abus constaté.
create policy "Anyone can insert a review" on public.reviews
  for insert to public
  with check (true);
create policy "Public can read reviews" on public.reviews
  for select to public
  using (true);

-- === support_tickets ===
create policy "insert_ticket_public" on public.support_tickets
  for insert to anon, authenticated
  with check (true);
create policy "select_own_agency_tickets" on public.support_tickets
  for select to authenticated
  using (source = 'agence' and exists (select 1 from agencies where agencies.id = support_tickets.agency_id and agencies.owner_id = auth.uid()));
create policy "select_own_client_tickets" on public.support_tickets
  for select to authenticated
  using (client_id = auth.uid());

-- === unavailability ===
create policy "indispo_all" on public.unavailability
  for all
  using (vehicle_id in (select v.id from vehicles v join agencies a on a.id = v.agency_id where a.owner_id = auth.uid()));

-- === vehicle_costs ===
create policy "agence_full_access_own_vehicle_costs" on public.vehicle_costs
  for all to authenticated
  using (exists (select 1 from agencies where agencies.id = vehicle_costs.agency_id and agencies.owner_id = auth.uid()))
  with check (exists (select 1 from agencies where agencies.id = vehicle_costs.agency_id and agencies.owner_id = auth.uid()));

-- === vehicle_expenses ===
create policy "agence_full_access_own_expenses" on public.vehicle_expenses
  for all to authenticated
  using (exists (select 1 from agencies where agencies.id = vehicle_expenses.agency_id and agencies.owner_id = auth.uid()));

-- === vehicle_maintenance ===
create policy "agence_full_access_own_maintenance" on public.vehicle_maintenance
  for all to authenticated
  using (exists (select 1 from agencies where agencies.id = vehicle_maintenance.agency_id and agencies.owner_id = auth.uid()))
  with check (exists (select 1 from agencies where agencies.id = vehicle_maintenance.agency_id and agencies.owner_id = auth.uid()));

-- === vehicle_marketplace_listings ===
create policy "agence_manage_own_listings" on public.vehicle_marketplace_listings
  for insert to authenticated
  with check (exists (select 1 from agencies where agencies.id = vehicle_marketplace_listings.agency_id and agencies.owner_id = auth.uid()));
create policy "agence_update_own_listings" on public.vehicle_marketplace_listings
  for update to authenticated
  using (exists (select 1 from agencies where agencies.id = vehicle_marketplace_listings.agency_id and agencies.owner_id = auth.uid()));
create policy "select_marketplace_listings" on public.vehicle_marketplace_listings
  for select to authenticated
  using (true);

-- === vehicle_trips ===
create policy "agence_full_access_own_trips" on public.vehicle_trips
  for all to authenticated
  using (exists (select 1 from agencies where agencies.id = vehicle_trips.agency_id and agencies.owner_id = auth.uid()))
  with check (exists (select 1 from agencies where agencies.id = vehicle_trips.agency_id and agencies.owner_id = auth.uid()));

-- === vehicles ===
create policy "vehicules_all" on public.vehicles
  for all
  using (agency_id in (select agencies.id from agencies where agencies.owner_id = auth.uid()));
create policy "vehicules_public" on public.vehicles
  for select to anon
  using (status = 'available');
