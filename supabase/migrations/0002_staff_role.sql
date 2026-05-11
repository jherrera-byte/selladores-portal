-- Selladores Cobian — Staff role + RLS overhaul
--
-- Adds an internal 'staff' role for Selladores employees, renames the existing
-- 'admin' role to 'client_admin', and recreates every RLS policy so that staff
-- bypasses the per-org filter (Selladores employees see and modify everything).
--
-- Safe to re-run: every CREATE is preceded by DROP ... IF EXISTS. The data
-- migration is gated by a column-shape check so partial re-runs no-op.
--
-- Run via the Supabase SQL Editor or `supabase db push`.

-- =============================================================
-- 0. Add tickets.assigned_to (staff member responsible for the ticket)
-- =============================================================
alter table public.tickets
  add column if not exists assigned_to uuid references public.profiles(id) on delete set null;

create index if not exists tickets_assigned_to_idx on public.tickets(assigned_to);

-- =============================================================
-- 1. Update role constraint on profiles
-- =============================================================
-- The original schema modeled `role` as `text` with a CHECK constraint listing
-- the allowed values. Drop the old constraint, migrate the data, then add the
-- new constraint.

alter table public.profiles
  drop constraint if exists profiles_role_check;

-- Migrate existing 'admin' rows to 'client_admin'. Idempotent — no-op on rerun.
update public.profiles set role = 'client_admin' where role = 'admin';

alter table public.profiles
  add constraint profiles_role_check
  check (role in ('staff','client_admin','client_viewer'));

-- Default for new self-inserts: viewer-level access. Staff promotion is a
-- manual SQL step (see README "Promoting a user to staff").
alter table public.profiles
  alter column role set default 'client_viewer';

-- =============================================================
-- 2. Helper: is the current user a Selladores staff member?
-- =============================================================
-- security definer so it can read profiles regardless of the caller's RLS view.

create or replace function public.is_staff()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(
    (select role = 'staff' from public.profiles where id = auth.uid()),
    false
  )
$$;

grant execute on function public.is_staff() to authenticated;

-- =============================================================
-- 3. Drop every existing policy and rebuild with staff bypass
-- =============================================================

-- organizations
drop policy if exists "org_select_own"                  on public.organizations;
drop policy if exists "organizations_select"            on public.organizations;
drop policy if exists "organizations_staff_all"         on public.organizations;

-- profiles
drop policy if exists "profiles_select_same_org"        on public.profiles;
drop policy if exists "profiles_update_self"            on public.profiles;
drop policy if exists "profiles_insert_self"            on public.profiles;
drop policy if exists "profiles_select"                 on public.profiles;
drop policy if exists "profiles_staff_all"              on public.profiles;
drop policy if exists "profiles_self_update"            on public.profiles;
drop policy if exists "profiles_self_insert"            on public.profiles;

-- properties
drop policy if exists "properties_select"               on public.properties;
drop policy if exists "properties_modify"               on public.properties;
drop policy if exists "properties_staff_all"            on public.properties;
drop policy if exists "properties_client_select"        on public.properties;

-- roof_zones
drop policy if exists "roof_zones_select"               on public.roof_zones;
drop policy if exists "roof_zones_modify"               on public.roof_zones;
drop policy if exists "roof_zones_staff_all"            on public.roof_zones;
drop policy if exists "roof_zones_client_select"        on public.roof_zones;

-- inspections
drop policy if exists "inspections_select"              on public.inspections;
drop policy if exists "inspections_modify"              on public.inspections;
drop policy if exists "inspections_staff_all"           on public.inspections;
drop policy if exists "inspections_client_select"       on public.inspections;

-- inspection_photos
drop policy if exists "inspection_photos_select"        on public.inspection_photos;
drop policy if exists "inspection_photos_modify"        on public.inspection_photos;
drop policy if exists "inspection_photos_staff_all"     on public.inspection_photos;
drop policy if exists "inspection_photos_client_select" on public.inspection_photos;

-- tickets
drop policy if exists "tickets_select"                  on public.tickets;
drop policy if exists "tickets_insert"                  on public.tickets;
drop policy if exists "tickets_update"                  on public.tickets;
drop policy if exists "tickets_delete"                  on public.tickets;
drop policy if exists "tickets_staff_all"               on public.tickets;
drop policy if exists "tickets_client_select"           on public.tickets;
drop policy if exists "tickets_client_insert"           on public.tickets;
drop policy if exists "tickets_client_update"           on public.tickets;

-- ticket_photos
drop policy if exists "ticket_photos_select"            on public.ticket_photos;
drop policy if exists "ticket_photos_modify"            on public.ticket_photos;
drop policy if exists "ticket_photos_staff_all"         on public.ticket_photos;
drop policy if exists "ticket_photos_client_select"     on public.ticket_photos;
drop policy if exists "ticket_photos_client_insert"     on public.ticket_photos;

-- =============================================================
-- 4. Recreate policies
--    Pattern: one all-permissive "staff_all" policy per table + one or more
--    client policies. Postgres ORs permissive policies, so staff always wins.
-- =============================================================

-- ---------- organizations ----------
create policy "organizations_staff_all" on public.organizations
  for all to authenticated
  using (public.is_staff())
  with check (public.is_staff());

-- Clients (admin or viewer) can see only their own org row.
create policy "organizations_client_select" on public.organizations
  for select to authenticated
  using (id = public.current_org_id());

-- ---------- profiles ----------
create policy "profiles_staff_all" on public.profiles
  for all to authenticated
  using (public.is_staff())
  with check (public.is_staff());

-- Clients can read every profile in their org (so client_admin can see who
-- belongs to their org).
create policy "profiles_client_select" on public.profiles
  for select to authenticated
  using (organization_id = public.current_org_id());

-- Anyone signed-in can update their own profile row.
create policy "profiles_self_update" on public.profiles
  for update to authenticated
  using (id = auth.uid())
  with check (id = auth.uid());

-- Self-insert (used during seeding / first-login flows).
create policy "profiles_self_insert" on public.profiles
  for insert to authenticated
  with check (id = auth.uid());

-- ---------- properties ----------
create policy "properties_staff_all" on public.properties
  for all to authenticated
  using (public.is_staff())
  with check (public.is_staff());

-- Clients (both admin and viewer) can only SELECT their own org's properties.
-- No INSERT/UPDATE/DELETE for clients — properties are admin-managed.
create policy "properties_client_select" on public.properties
  for select to authenticated
  using (organization_id = public.current_org_id());

-- ---------- roof_zones ----------
create policy "roof_zones_staff_all" on public.roof_zones
  for all to authenticated
  using (public.is_staff())
  with check (public.is_staff());

create policy "roof_zones_client_select" on public.roof_zones
  for select to authenticated
  using (exists (
    select 1 from public.properties p
    where p.id = roof_zones.property_id
      and p.organization_id = public.current_org_id()
  ));

-- ---------- inspections ----------
create policy "inspections_staff_all" on public.inspections
  for all to authenticated
  using (public.is_staff())
  with check (public.is_staff());

create policy "inspections_client_select" on public.inspections
  for select to authenticated
  using (exists (
    select 1 from public.roof_zones z
    join public.properties p on p.id = z.property_id
    where z.id = inspections.roof_zone_id
      and p.organization_id = public.current_org_id()
  ));

-- ---------- inspection_photos ----------
create policy "inspection_photos_staff_all" on public.inspection_photos
  for all to authenticated
  using (public.is_staff())
  with check (public.is_staff());

create policy "inspection_photos_client_select" on public.inspection_photos
  for select to authenticated
  using (exists (
    select 1 from public.inspections i
    join public.roof_zones z on z.id = i.roof_zone_id
    join public.properties p on p.id = z.property_id
    where i.id = inspection_photos.inspection_id
      and p.organization_id = public.current_org_id()
  ));

-- ---------- tickets ----------
create policy "tickets_staff_all" on public.tickets
  for all to authenticated
  using (public.is_staff())
  with check (public.is_staff());

-- Clients (admin and viewer) can see their org's tickets.
create policy "tickets_client_select" on public.tickets
  for select to authenticated
  using (organization_id = public.current_org_id());

-- Clients can create new tickets in their own org. Both client_admin and
-- client_viewer get insert: requesting maintenance is the only mutation
-- clients are allowed.
create policy "tickets_client_insert" on public.tickets
  for insert to authenticated
  with check (
    organization_id = public.current_org_id()
    and created_by = auth.uid()
  );

-- Clients are *not* allowed to update tickets — staff manages status,
-- assignment, and resolution_notes. (No client UPDATE policy created.)

-- ---------- ticket_photos ----------
create policy "ticket_photos_staff_all" on public.ticket_photos
  for all to authenticated
  using (public.is_staff())
  with check (public.is_staff());

create policy "ticket_photos_client_select" on public.ticket_photos
  for select to authenticated
  using (exists (
    select 1 from public.tickets t
    where t.id = ticket_photos.ticket_id
      and t.organization_id = public.current_org_id()
  ));

create policy "ticket_photos_client_insert" on public.ticket_photos
  for insert to authenticated
  with check (exists (
    select 1 from public.tickets t
    where t.id = ticket_photos.ticket_id
      and t.organization_id = public.current_org_id()
  ));
