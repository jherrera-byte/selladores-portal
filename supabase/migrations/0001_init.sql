-- Selladores Cobian — Beta Client Portal — initial schema
-- Run via: supabase db push  (after `supabase link`)
-- or paste into the Supabase SQL editor.

-- =============================================================
-- Idempotency guards — safe to re-run after a partial failure.
-- Drops in reverse dependency order; CASCADE removes child policies,
-- indexes, triggers, and any rows. DO NOT run this in production once
-- you have real data — it is destructive on tables that already exist.
--
-- Note: there is no standalone DROP TRIGGER here because
--   `DROP TRIGGER IF EXISTS <name> ON public.roof_zones`
-- still fails with 42P01 if public.roof_zones itself does not exist
-- (the IF EXISTS qualifies the trigger, not the table). The
-- `DROP TABLE ... CASCADE` for roof_zones below already drops every
-- trigger attached to that table, so this works against both an empty
-- database and a partially-populated one.
-- =============================================================
drop table if exists public.ticket_photos      cascade;
drop table if exists public.tickets            cascade;
drop table if exists public.inspection_photos  cascade;
drop table if exists public.inspections        cascade;
drop table if exists public.roof_zones         cascade;
drop table if exists public.properties         cascade;
drop table if exists public.profiles           cascade;
drop table if exists public.organizations      cascade;

drop function if exists public.roof_zones_set_derived() cascade;
drop function if exists public.current_org_id()         cascade;

-- Storage policies live on storage.objects (not on our tables), so the
-- table DROPs above do not clean them up. Drop them explicitly.
drop policy if exists "public_read_property_photos"    on storage.objects;
drop policy if exists "public_read_ticket_photos"      on storage.objects;
drop policy if exists "public_read_inspection_photos"  on storage.objects;
drop policy if exists "public_read_inspection_reports" on storage.objects;
drop policy if exists "auth_insert_ticket_photos"      on storage.objects;
drop policy if exists "auth_insert_inspection_photos"  on storage.objects;
drop policy if exists "auth_insert_property_photos"    on storage.objects;
drop policy if exists "auth_insert_inspection_reports" on storage.objects;

-- =============================================================
-- Extensions
-- =============================================================
create extension if not exists "pgcrypto";

-- =============================================================
-- Tables
-- =============================================================

create table public.organizations (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  logo_url    text,
  created_at  timestamptz not null default now()
);

create table public.profiles (
  id              uuid primary key references auth.users(id) on delete cascade,
  organization_id uuid not null references public.organizations(id) on delete restrict,
  full_name       text not null,
  role            text not null default 'admin' check (role in ('admin','viewer')),
  created_at      timestamptz not null default now()
);
create index profiles_organization_id_idx on public.profiles(organization_id);

create table public.properties (
  id              uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  name            text not null,
  brand           text,
  address         text not null,
  city            text not null,
  country         text not null,
  photo_url       text,
  created_at      timestamptz not null default now()
);
create index properties_organization_id_idx on public.properties(organization_id);

create table public.roof_zones (
  id                    uuid primary key default gen_random_uuid(),
  property_id           uuid not null references public.properties(id) on delete cascade,
  name                  text not null,
  area_sqm              numeric(12,2) not null,
  -- area_sqft and warranty_expiry_date are populated by the
  -- roof_zones_set_derived_trg trigger below (BEFORE INSERT/UPDATE).
  -- They used to be GENERATED columns, but Postgres rejects the
  -- warranty_expiry_date expression as non-immutable (date + interval
  -- cast through text), so both derived values now live in a trigger.
  area_sqft             numeric(12,2),
  system_manufacturer   text not null,
  system_product        text not null,
  system_category       text not null,
  install_date          date not null,
  warranty_years        int  not null check (warranty_years > 0),
  warranty_expiry_date  date,
  installer             text not null default 'Selladores Cobian',
  notes                 text,
  created_at            timestamptz not null default now()
);
create index roof_zones_property_id_idx on public.roof_zones(property_id);
create index roof_zones_warranty_expiry_idx on public.roof_zones(warranty_expiry_date);

create or replace function public.roof_zones_set_derived()
returns trigger
language plpgsql
as $$
begin
  new.area_sqft := new.area_sqm * 10.7639;
  new.warranty_expiry_date :=
    (new.install_date + (new.warranty_years || ' years')::interval)::date;
  return new;
end;
$$;

create trigger roof_zones_set_derived_trg
before insert or update of area_sqm, install_date, warranty_years
on public.roof_zones
for each row execute function public.roof_zones_set_derived();

create table public.inspections (
  id               uuid primary key default gen_random_uuid(),
  roof_zone_id     uuid not null references public.roof_zones(id) on delete cascade,
  inspection_date  date not null,
  inspector_name   text not null,
  report_pdf_url   text,
  summary          text not null,
  created_at       timestamptz not null default now()
);
create index inspections_roof_zone_id_idx on public.inspections(roof_zone_id);
create index inspections_date_idx on public.inspections(inspection_date desc);

create table public.inspection_photos (
  id            uuid primary key default gen_random_uuid(),
  inspection_id uuid not null references public.inspections(id) on delete cascade,
  photo_url     text not null,
  caption       text
);
create index inspection_photos_inspection_id_idx on public.inspection_photos(inspection_id);

create table public.tickets (
  id                uuid primary key default gen_random_uuid(),
  organization_id   uuid not null references public.organizations(id) on delete cascade,
  property_id       uuid not null references public.properties(id) on delete cascade,
  roof_zone_id      uuid references public.roof_zones(id) on delete set null,
  title             text not null,
  description       text not null,
  priority          text not null check (priority in ('baja','media','alta','urgente')),
  status            text not null default 'abierto'
                          check (status in ('abierto','programado','en_progreso','cerrado')),
  created_by        uuid not null references public.profiles(id) on delete restrict default auth.uid(),
  created_at        timestamptz not null default now(),
  closed_at         timestamptz,
  resolution_notes  text
);
create index tickets_organization_id_idx on public.tickets(organization_id);
create index tickets_property_id_idx on public.tickets(property_id);
create index tickets_roof_zone_id_idx on public.tickets(roof_zone_id);
create index tickets_status_idx on public.tickets(status);
create index tickets_created_at_idx on public.tickets(created_at desc);

create table public.ticket_photos (
  id         uuid primary key default gen_random_uuid(),
  ticket_id  uuid not null references public.tickets(id) on delete cascade,
  photo_url  text not null
);
create index ticket_photos_ticket_id_idx on public.ticket_photos(ticket_id);

-- =============================================================
-- Helper: current user's organization id
-- =============================================================
create or replace function public.current_org_id()
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select organization_id from public.profiles where id = auth.uid()
$$;

grant execute on function public.current_org_id() to authenticated;

-- =============================================================
-- Row Level Security
-- =============================================================
alter table public.organizations     enable row level security;
alter table public.profiles          enable row level security;
alter table public.properties        enable row level security;
alter table public.roof_zones        enable row level security;
alter table public.inspections       enable row level security;
alter table public.inspection_photos enable row level security;
alter table public.tickets           enable row level security;
alter table public.ticket_photos     enable row level security;

-- organizations: members can read their org.
create policy "org_select_own" on public.organizations
  for select using (id = public.current_org_id());

-- profiles: see profiles in same org; update only your own.
create policy "profiles_select_same_org" on public.profiles
  for select using (organization_id = public.current_org_id());
create policy "profiles_update_self" on public.profiles
  for update using (id = auth.uid()) with check (id = auth.uid());
-- Inserts of profiles are done by service role / SQL during seeding.
create policy "profiles_insert_self" on public.profiles
  for insert with check (id = auth.uid());

-- properties: scoped to org.
create policy "properties_select" on public.properties
  for select using (organization_id = public.current_org_id());
create policy "properties_modify" on public.properties
  for all using (organization_id = public.current_org_id())
        with check (organization_id = public.current_org_id());

-- roof_zones: scoped via parent property.
create policy "roof_zones_select" on public.roof_zones
  for select using (exists (
    select 1 from public.properties p
    where p.id = roof_zones.property_id and p.organization_id = public.current_org_id()
  ));
create policy "roof_zones_modify" on public.roof_zones
  for all using (exists (
    select 1 from public.properties p
    where p.id = roof_zones.property_id and p.organization_id = public.current_org_id()
  )) with check (exists (
    select 1 from public.properties p
    where p.id = roof_zones.property_id and p.organization_id = public.current_org_id()
  ));

-- inspections: scoped via roof_zone -> property.
create policy "inspections_select" on public.inspections
  for select using (exists (
    select 1 from public.roof_zones z
    join public.properties p on p.id = z.property_id
    where z.id = inspections.roof_zone_id and p.organization_id = public.current_org_id()
  ));
create policy "inspections_modify" on public.inspections
  for all using (exists (
    select 1 from public.roof_zones z
    join public.properties p on p.id = z.property_id
    where z.id = inspections.roof_zone_id and p.organization_id = public.current_org_id()
  )) with check (exists (
    select 1 from public.roof_zones z
    join public.properties p on p.id = z.property_id
    where z.id = inspections.roof_zone_id and p.organization_id = public.current_org_id()
  ));

-- inspection_photos: scoped via inspection.
create policy "inspection_photos_select" on public.inspection_photos
  for select using (exists (
    select 1 from public.inspections i
    join public.roof_zones z on z.id = i.roof_zone_id
    join public.properties p on p.id = z.property_id
    where i.id = inspection_photos.inspection_id and p.organization_id = public.current_org_id()
  ));
create policy "inspection_photos_modify" on public.inspection_photos
  for all using (exists (
    select 1 from public.inspections i
    join public.roof_zones z on z.id = i.roof_zone_id
    join public.properties p on p.id = z.property_id
    where i.id = inspection_photos.inspection_id and p.organization_id = public.current_org_id()
  )) with check (exists (
    select 1 from public.inspections i
    join public.roof_zones z on z.id = i.roof_zone_id
    join public.properties p on p.id = z.property_id
    where i.id = inspection_photos.inspection_id and p.organization_id = public.current_org_id()
  ));

-- tickets: scoped to org. Inserts must set created_by = auth.uid().
create policy "tickets_select" on public.tickets
  for select using (organization_id = public.current_org_id());
create policy "tickets_insert" on public.tickets
  for insert with check (
    organization_id = public.current_org_id()
    and created_by = auth.uid()
  );
create policy "tickets_update" on public.tickets
  for update using (organization_id = public.current_org_id())
              with check (organization_id = public.current_org_id());
create policy "tickets_delete" on public.tickets
  for delete using (organization_id = public.current_org_id());

-- ticket_photos: scoped via ticket.
create policy "ticket_photos_select" on public.ticket_photos
  for select using (exists (
    select 1 from public.tickets t
    where t.id = ticket_photos.ticket_id and t.organization_id = public.current_org_id()
  ));
create policy "ticket_photos_modify" on public.ticket_photos
  for all using (exists (
    select 1 from public.tickets t
    where t.id = ticket_photos.ticket_id and t.organization_id = public.current_org_id()
  )) with check (exists (
    select 1 from public.tickets t
    where t.id = ticket_photos.ticket_id and t.organization_id = public.current_org_id()
  ));

-- =============================================================
-- Storage buckets + policies
-- =============================================================
insert into storage.buckets (id, name, public)
values
  ('property-photos',     'property-photos',     true),
  ('ticket-photos',       'ticket-photos',       true),
  ('inspection-photos',   'inspection-photos',   true),
  ('inspection-reports',  'inspection-reports',  true)
on conflict (id) do nothing;

-- Public read for all four buckets.
create policy "public_read_property_photos"    on storage.objects for select using (bucket_id = 'property-photos');
create policy "public_read_ticket_photos"      on storage.objects for select using (bucket_id = 'ticket-photos');
create policy "public_read_inspection_photos"  on storage.objects for select using (bucket_id = 'inspection-photos');
create policy "public_read_inspection_reports" on storage.objects for select using (bucket_id = 'inspection-reports');

-- Authenticated insert (clients uploading ticket photos, etc.).
create policy "auth_insert_ticket_photos"      on storage.objects for insert
  to authenticated with check (bucket_id = 'ticket-photos');
create policy "auth_insert_inspection_photos"  on storage.objects for insert
  to authenticated with check (bucket_id = 'inspection-photos');
create policy "auth_insert_property_photos"    on storage.objects for insert
  to authenticated with check (bucket_id = 'property-photos');
create policy "auth_insert_inspection_reports" on storage.objects for insert
  to authenticated with check (bucket_id = 'inspection-reports');
