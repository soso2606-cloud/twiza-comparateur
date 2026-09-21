-- ===================================================================
-- STOCKAGE (Supabase Storage) — état live au 21 septembre 2026,
-- après correction de la confidentialité des documents.
-- ===================================================================

-- Buckets et leur visibilité
-- agency-documents            : privé (corrigé le 21/09/2026, était public)
-- agency-verification-docs    : privé
-- customer-ids                : privé (pièces d'identité clients)
-- invoices-pdf                : privé
-- job-applications            : privé (upload public autorisé, lecture non)
-- handover-photos             : public (photos état des lieux)
-- vehicle-photos              : public (photos véhicules, affichage marketplace)

insert into storage.buckets (id, name, public)
values
  ('agency-documents', 'agency-documents', false),
  ('agency-verification-docs', 'agency-verification-docs', false),
  ('customer-ids', 'customer-ids', false),
  ('invoices-pdf', 'invoices-pdf', false),
  ('job-applications', 'job-applications', false),
  ('handover-photos', 'handover-photos', true),
  ('vehicle-photos', 'vehicle-photos', true)
on conflict (id) do update set public = excluded.public;

-- Règles d'accès aux fichiers (storage.objects)
-- Convention de chemin utilisée partout : {agency_id}/{...nom de fichier}

create policy "agency_documents_owner_or_admin_read" on storage.objects
  for select to authenticated
  using (
    bucket_id = 'agency-documents'
    and (
      exists (select 1 from admin_users where user_id = auth.uid())
      or exists (select 1 from agencies where agencies.owner_id = auth.uid() and objects.name like agencies.id::text || '/%')
    )
  );
create policy "agency_documents_authenticated_insert" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'agency-documents');

create policy "customer_ids_owner_or_admin_read" on storage.objects
  for select to authenticated
  using (
    bucket_id = 'customer-ids'
    and (
      exists (select 1 from admin_users where user_id = auth.uid())
      or exists (select 1 from agencies where agencies.owner_id = auth.uid() and objects.name like agencies.id::text || '/%')
    )
  );
create policy "customer_ids_authenticated_insert" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'customer-ids');

create policy "verification_docs_owner_or_admin_read" on storage.objects
  for select to authenticated
  using (
    bucket_id = 'agency-verification-docs'
    and (
      exists (select 1 from admin_users where user_id = auth.uid())
      or exists (select 1 from agencies where agencies.owner_id = auth.uid() and objects.name like agencies.id::text || '/%')
    )
  );
create policy "verification_docs_authenticated_insert" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'agency-verification-docs');

create policy "invoices_pdf_owner_read" on storage.objects
  for select to authenticated
  using (
    bucket_id = 'invoices-pdf'
    and exists (select 1 from agencies where agencies.owner_id = auth.uid() and objects.name like agencies.id::text || '/%')
  );

create policy "job_cv_public_upload" on storage.objects
  for insert to public
  with check (bucket_id = 'job-applications');

create policy "handover_photos_authenticated_insert" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'handover-photos');
create policy "handover_photos_authenticated_delete" on storage.objects
  for delete to authenticated
  using (bucket_id = 'handover-photos');
create policy "handover_photos_public_read" on storage.objects
  for select to public
  using (bucket_id = 'handover-photos');

create policy "vehicle_photos_authenticated_insert" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'vehicle-photos');
create policy "vehicle_photos_public_read" on storage.objects
  for select to public
  using (bucket_id = 'vehicle-photos');
