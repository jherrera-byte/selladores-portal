import { createBrowserClient } from '@supabase/ssr';

// Untyped client — table columns aren't statically checked.
// Trade-off acceptable for the beta; revisit by running
// `supabase gen types typescript` once the schema stabilizes.
export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  );
}
