# Selladores Cobian — Client Portal (Beta)

Next.js 14 + Supabase B2B portal for Selladores Cobian's hospitality clients. Clients log in to see their roofing/waterproofing assets across multiple Caribbean properties, request maintenance, and review inspection history.

UI is in Caribbean Latin American Spanish; code, comments, and DB columns are in English.

## Stack

- Next.js 14 App Router, TypeScript, React 18 (Server Components by default)
- Tailwind CSS + shadcn/ui (Radix primitives, lucide-react)
- Supabase: Auth (email/password), Postgres, Storage; `@supabase/ssr` cookie-based auth
- react-hook-form, zod
- yet-another-react-lightbox for photo galleries
- pnpm; deploys to Vercel

## Prerequisites

- Node.js 20 LTS or newer
- pnpm 9+ (this project was scaffolded with `npx pnpm`). To install globally: `npm i -g pnpm` (may need `sudo`), or `corepack enable && corepack prepare pnpm@latest --activate`. You can also just keep using `npx pnpm <cmd>`.
- A Supabase project (free tier is enough for the beta)

## 1. Install dependencies

```bash
pnpm install
```

## 2. Configure environment variables

Copy the example and fill in real values from your Supabase project (Dashboard → Project Settings → API):

```bash
cp .env.local.example .env.local
```

Required:

| Variable | Where to find it |
| -- | -- |
| `NEXT_PUBLIC_SUPABASE_URL` | Project Settings → API → Project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Project Settings → API → `anon` `public` key |

Optional (only for seeding via service role):

| Variable | Notes |
| -- | -- |
| `SUPABASE_SERVICE_ROLE_KEY` | Service role key. **Never** expose to the browser. |

## 3. Run the database migration

Either:

**Option A — Supabase CLI:**
```bash
# one-time
supabase link --project-ref <your-project-ref>

supabase db push
```

**Option B — paste into the SQL editor:**
Open Supabase Dashboard → SQL Editor → New query → paste contents of `supabase/migrations/0001_init.sql` → Run.

This creates all tables, generated columns (`area_sqft`, `warranty_expiry_date`), RLS policies, and storage buckets (`property-photos`, `ticket-photos`, `inspection-photos`, `inspection-reports`).

## 4. Create the first admin user

The seed assigns a profile to an existing `auth.users` row, so create the user *first*.

1. Supabase Dashboard → Authentication → **Users** → **Add user** → **Create new user**.
2. Email: `javier@selladorescobian.com` (or any address you'll log in with).
3. Set a password. Tick **Auto Confirm User**.
4. Save the user. **Copy the user's UUID** — you'll need it in step 5.

## 5. Load the seed data

1. Open `supabase/seed.sql`.
2. Replace the placeholder UUID at the top:
   ```
   v_admin_user_id uuid := '00000000-0000-0000-0000-000000000000';
   ```
   with the UUID you copied in step 4.
3. Paste into the SQL editor and Run. (Or `psql "$(supabase status -o json | jq -r '.DB.URL')" -f supabase/seed.sql` if you prefer the CLI.)

You should now have:
- Organization: Four Seasons Caribbean
- 2 properties (Tropicalia Miches, Mandarin Oriental Grand Cayman)
- 7 roof zones across the two properties
- 5 inspections, 4 tickets

## 5b. (After running migration `0002_staff_role.sql`) Promoting a user to staff

Migration `0002_staff_role.sql` introduces a new `staff` role for Selladores employees, with full access across every client organization (used by `/admin/*`). The migration also renames the existing `admin` role to `client_admin` automatically — your existing data is preserved.

After applying the migration, promote your initial admin user to `staff` from the Supabase SQL Editor:

```sql
UPDATE public.profiles
SET role = 'staff'
WHERE id = (
  SELECT id FROM auth.users
  WHERE email = 'jherrera@selladorescobian.com'
);
```

To promote additional staff later, swap the email and re-run. Staff users see the **Admin** link in the header and have full access to `/admin/*` routes.

> **Re-seeding caveat**: `supabase/seed.sql` still inserts `role = 'admin'`, which the new CHECK constraint rejects. The migration is idempotent on existing rows, so you only hit this if you re-run the seed from scratch on an already-migrated DB. If you need to re-seed, change `'admin'` to `'client_admin'` in `seed.sql` first.

## 6. Run the dev server

```bash
pnpm dev
```

Open <http://localhost:3000>. You'll be redirected to `/login`. Sign in with the user from step 4 → land on `/dashboard`.

## Other commands

```bash
pnpm typecheck      # tsc --noEmit
pnpm lint           # next lint
pnpm build          # production build
```

## Project structure

```
app/
  (app)/            # auth-required routes, share a header layout
    dashboard/
    propiedades/
      [id]/
        techos/[zoneId]/
    tickets/
      nuevo/
      [id]/
    perfil/
  login/
  auth/signout/     # POST → sign out, redirect to /login
components/
  ui/               # shadcn/ui primitives
  ...               # warranty-badge, ticket-badges, stat-card, header, photo-gallery
lib/
  i18n/es.ts        # all Spanish strings — edit here
  supabase/         # browser, server, middleware clients
  types/database.ts
  format.ts         # DD/MM/YYYY, warranty helpers
  auth.ts           # requireProfile() helper
supabase/
  migrations/0001_init.sql
  seed.sql
middleware.ts       # session refresh + route guard
```

## Customization notes

- **Brand color** — defined as the CSS variable `--brand` in `app/globals.css`. The default is `219 73% 21%` (≈ `#0F2C5C`). Edit that one value to re-skin.
- **Strings** — everything user-facing lives in `lib/i18n/es.ts`. No raw strings in JSX.
- **Date format** — `lib/format.ts` `formatDate()` formats every date as `DD/MM/YYYY`.

## Common gotchas

- **"No profile" loop on login** — the auth user exists but `public.profiles` has no matching row. Insert the profile row pointing at an org (see step 5).
- **RLS denials** — every row must be reachable via `current_org_id()`. New properties/zones/tickets created outside the app should set `organization_id` correctly.
- **Storage uploads failing** — ensure the four buckets exist (the migration creates them) and that the user is signed in (insert policies require `authenticated`).
- **Generated column errors when seeding** — never set `area_sqft` or `warranty_expiry_date` manually; they're `GENERATED ALWAYS … STORED`.

## What's intentionally **not** in the beta

Multi-language, notifications, payments, third-party integrations (ServiceChannel etc.), native mobile, internal Selladores admin panel, 2FA, audit logs, AI features. See the spec for the full out-of-scope list.

## Deploy to Vercel

1. Push the repo to GitHub.
2. In Vercel: New Project → Import → set the same env vars as `.env.local`.
3. Deploy. (No build customization needed — Vercel auto-detects Next.js.)
