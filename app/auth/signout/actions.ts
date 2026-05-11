'use server';

import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';

export async function signOutAction(): Promise<void> {
  const supabase = createClient();
  // @supabase/ssr clears the auth cookies via the cookieStore setters wired in
  // lib/supabase/server.ts.
  await supabase.auth.signOut();
  redirect('/login');
}
