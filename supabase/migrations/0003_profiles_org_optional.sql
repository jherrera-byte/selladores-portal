-- Selladores Cobian — Phase 2 — profiles.organization_id becomes optional
--
-- Why: staff users (Cobian employees) do not belong to any client organization.
-- The original schema modeled organization_id as NOT NULL + ON DELETE RESTRICT,
-- which (a) forced staff users into an arbitrary org, and (b) made
-- "delete organization" fail with FK violations whenever members existed.
--
-- This migration:
--   1. Drops the existing FK constraint
--   2. Makes organization_id NULLABLE
--   3. Re-creates the FK with ON DELETE CASCADE (so deleting an org
--      automatically removes its client profile rows)
--   4. Adds a CHECK constraint enforcing that only role='staff' rows
--      may have organization_id IS NULL
--   5. Migrates existing data: staff rows lose their org assignment
--
-- Safe to re-run.
--
-- Run via the Supabase SQL Editor or `supabase db push`.

-- =============================================================
-- 1. Drop existing FK + NOT NULL
-- =============================================================
alter table public.profiles
  drop constraint if exists profiles_organization_id_fkey;

alter table public.profiles
  alter column organization_id drop not null;

-- =============================================================
-- 2. Data migration — staff rows have no organization
-- =============================================================
-- Done *before* re-adding the FK and CHECK so that an existing
-- inconsistent state (staff row with a stale organization_id) is
-- corrected first.
update public.profiles
  set organization_id = null
  where role = 'staff';

-- =============================================================
-- 3. Re-add FK with ON DELETE CASCADE
-- =============================================================
alter table public.profiles
  add constraint profiles_organization_id_fkey
  foreign key (organization_id)
  references public.organizations(id)
  on delete cascade;

-- =============================================================
-- 4. CHECK: non-staff rows must always have an organization
-- =============================================================
alter table public.profiles
  drop constraint if exists profiles_org_required_for_clients;

alter table public.profiles
  add constraint profiles_org_required_for_clients
  check (role = 'staff' or organization_id is not null);
