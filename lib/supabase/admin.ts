import 'server-only';
import { createClient } from '@supabase/supabase-js';

// Service-role Supabase client. Bypasses RLS — only import from server
// components, route handlers, or server actions under app/(app)/admin/**.
// Never import from client components.
export function createAdminClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { autoRefreshToken: false, persistSession: false } },
  );
}
