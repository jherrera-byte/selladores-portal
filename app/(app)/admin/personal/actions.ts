'use server';

import { revalidatePath } from 'next/cache';
import { createAdminClient } from '@/lib/supabase/admin';
import { requireStaff } from '@/lib/auth';
import { friendlyAuthError } from '@/lib/auth-errors';
import { es } from '@/lib/i18n/es';
import { asciiSafe, deepAsciiSafe } from '@/lib/text';

type Result = { ok: true } | { ok: false; error: string };

// "Ban forever" placeholder: 100 years. Supabase reads ban_duration as a
// Go duration string; 'none' lifts the ban.
const FOREVER = '876000h';

export async function inviteStaff(email: string, fullName: string): Promise<Result> {
  await requireStaff();

  const cleanEmail = email.trim().toLowerCase();
  const cleanName = fullName.trim();
  if (!cleanEmail || !cleanEmail.includes('@')) {
    return { ok: false, error: es.errors.emailInvalid };
  }
  if (cleanName.length < 2) {
    return { ok: false, error: es.errors.nameRequired };
  }

  const admin = createAdminClient();

  // Mirror the env-var resolution used by the org-user invite action.
  const appUrl = (process.env.NEXT_PUBLIC_APP_URL ?? process.env.NEXT_PUBLIC_SITE_URL)?.replace(
    /\/$/,
    '',
  );
  const redirectTo = appUrl ? `${appUrl}/completar-invitacion` : undefined;

  const inviteOptions = {
    redirectTo,
    data: {
      invite_subject: 'Te invitaron al portal interno de Selladores Cobian',
    },
  };
  const safeEmail = asciiSafe(cleanEmail);
  const safeOptions = deepAsciiSafe(inviteOptions);

  // TEMP DEBUG (remove once invite flow is stable): same instrumentation as
  // the org-user invite action to catch any non-ASCII char that breaks the
  // ByteString check inside Supabase auth-js.
  const _debugPayload = { email: safeEmail, options: safeOptions };
  const _debugString = JSON.stringify(_debugPayload);
  console.log('[invite-staff-debug] length:', _debugString.length);
  console.log('[invite-staff-debug] payload:', _debugString);
  for (let i = 0; i < _debugString.length; i++) {
    const code = _debugString.charCodeAt(i);
    if (code > 127) {
      console.log(
        `[invite-staff-debug] non-ASCII @${i}: "${_debugString[i]}" (U+${code
          .toString(16)
          .padStart(4, '0')
          .toUpperCase()})`,
      );
    }
  }

  const { data, error } = await admin.auth.admin.inviteUserByEmail(
    safeEmail,
    safeOptions,
  );
  if (error || !data?.user) {
    const msg = error?.message ?? 'No se pudo enviar la invitación.';
    return { ok: false, error: friendlyAuthError(msg) };
  }

  const { error: profileErr } = await admin.from('profiles').upsert(
    {
      id: data.user.id,
      organization_id: null,
      full_name: cleanName,
      role: 'staff',
    },
    { onConflict: 'id' },
  );
  if (profileErr) return { ok: false, error: profileErr.message };

  revalidatePath('/admin/personal');
  return { ok: true };
}

export async function deactivateStaff(userId: string): Promise<Result> {
  await requireStaff();
  const admin = createAdminClient();
  const { error } = await admin.auth.admin.updateUserById(userId, {
    ban_duration: FOREVER,
  });
  if (error) return { ok: false, error: error.message };
  revalidatePath('/admin/personal');
  return { ok: true };
}

export async function reactivateStaff(userId: string): Promise<Result> {
  await requireStaff();
  const admin = createAdminClient();
  const { error } = await admin.auth.admin.updateUserById(userId, {
    ban_duration: 'none',
  });
  if (error) return { ok: false, error: error.message };
  revalidatePath('/admin/personal');
  return { ok: true };
}

export async function removeStaff(userId: string): Promise<Result> {
  await requireStaff();
  const admin = createAdminClient();
  // Deleting the auth user cascades to public.profiles via the FK on
  // profiles.id -> auth.users(id) ON DELETE CASCADE (defined in 0001).
  const { error } = await admin.auth.admin.deleteUser(userId);
  if (error) return { ok: false, error: error.message };
  revalidatePath('/admin/personal');
  return { ok: true };
}
