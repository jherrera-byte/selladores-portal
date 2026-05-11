import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import type { Organization, Profile } from '@/lib/types/database';

export async function requireSession() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect('/login');
  return { supabase, user };
}

export async function requireProfile(): Promise<{
  profile: Profile;
  // Staff users have no organization, so this is null for role='staff'.
  organization: Organization | null;
  email: string;
  supabase: ReturnType<typeof createClient>;
}> {
  const { supabase, user } = await requireSession();

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .maybeSingle();

  if (!profile) {
    // No profile row — user signed up but no org assignment yet.
    redirect('/login?reason=no-profile');
  }

  let organization: Organization | null = null;
  if (profile.organization_id) {
    const { data } = await supabase
      .from('organizations')
      .select('*')
      .eq('id', profile.organization_id)
      .maybeSingle();
    organization = data ?? null;
  }

  return { profile, organization, email: user.email ?? '', supabase };
}

export async function requireStaff() {
  const ctx = await requireProfile();
  if (ctx.profile.role !== 'staff') redirect('/dashboard?error=staff_only');
  return ctx;
}
