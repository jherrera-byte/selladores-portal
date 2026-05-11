-- Selladores Cobian — Phase 2 — ticket_comments
--
-- Adds a comments / thread table to tickets. Two visibility modes:
--   - is_internal = false  -> visible to staff *and* the ticket's org clients
--   - is_internal = true   -> visible only to staff
--
-- Safe to re-run: the table is dropped + recreated, and policies are explicit
-- DROP-then-CREATE (DROP TABLE ... CASCADE already removes the table's
-- policies, but we keep the policy DROPs nowhere needed since the CREATE
-- runs on a fresh table).
--
-- Run via the Supabase SQL Editor or `supabase db push`.

drop table if exists public.ticket_comments cascade;

create table public.ticket_comments (
  id           uuid primary key default gen_random_uuid(),
  ticket_id    uuid not null references public.tickets(id)  on delete cascade,
  author_id    uuid not null references public.profiles(id) on delete restrict,
  body         text not null,
  is_internal  boolean not null default false,
  created_at   timestamptz not null default now()
);
create index ticket_comments_ticket_id_idx  on public.ticket_comments(ticket_id);
create index ticket_comments_created_at_idx on public.ticket_comments(created_at);

alter table public.ticket_comments enable row level security;

-- ---------- Staff: full access ----------
create policy "ticket_comments_staff_all" on public.ticket_comments
  for all to authenticated
  using (public.is_staff())
  with check (public.is_staff());

-- ---------- Clients: read non-internal comments on tickets in their org ----------
create policy "ticket_comments_client_select" on public.ticket_comments
  for select to authenticated
  using (
    is_internal = false
    and exists (
      select 1 from public.tickets t
      where t.id = ticket_comments.ticket_id
        and t.organization_id = public.current_org_id()
    )
  );

-- ---------- Clients: post non-internal comments on tickets in their org ----------
-- Author must be the current user. Internal comments are not allowed for
-- clients (with check is_internal = false).
create policy "ticket_comments_client_insert" on public.ticket_comments
  for insert to authenticated
  with check (
    is_internal = false
    and author_id = auth.uid()
    and exists (
      select 1 from public.tickets t
      where t.id = ticket_comments.ticket_id
        and t.organization_id = public.current_org_id()
    )
  );

-- No client UPDATE / DELETE — comments are append-only for audit purposes.
