'use server';

import { revalidatePath } from 'next/cache';
import { createAdminClient } from '@/lib/supabase/admin';
import { requireStaff } from '@/lib/auth';
import { friendlyAuthError } from '@/lib/auth-errors';
import { es } from '@/lib/i18n/es';
import { asciiSafe, deepAsciiSafe } from '@/lib/text';
import type { Role } from '@/lib/types/database';

type InviteResult = { ok: true } | { ok: false; error: string };

export async function inviteUserToOrg(
  orgId: string,
  email: string,
  fullName: string,
  role: Extract<Role, 'client_admin' | 'client_viewer'>,
): Promise<InviteResult> {
  await requireStaff();

  const cleanEmail = email.trim().toLowerCase();
  const cleanName = fullName.trim();
  if (!cleanEmail || !cleanEmail.includes('@')) {
    return { ok: false, error: es.errors.emailInvalid };
  }
  if (cleanName.length < 2) {
    return { ok: false, error: es.errors.nameRequired };
  }
  if (role !== 'client_admin' && role !== 'client_viewer') {
    return { ok: false, error: 'Rol inválido.' };
  }

  const admin = createAdminClient();

  // Fetch the org name so we can include it in the invite payload data for
  // optional use in custom email templates. (Supabase invite templates are
  // global; configure the org name as part of the template if desired.)
  const { data: org } = await admin
    .from('organizations')
    .select('name')
    .eq('id', orgId)
    .maybeSingle();

  // The invite email links to Supabase's verify endpoint, which then
  // redirects here with either ?code=... (PKCE) or #access_token=... (implicit).
  // The /completar-invitacion page bootstraps the session from whichever
  // format arrives, so we point straight at it instead of a callback hop.
  const appUrl = (process.env.NEXT_PUBLIC_APP_URL ?? process.env.NEXT_PUBLIC_SITE_URL)?.replace(
    /\/$/,
    '',
  );
  const redirectTo = appUrl ? `${appUrl}/completar-invitacion` : undefined;

  const inviteOptions = {
    redirectTo,
    data: {
      invite_subject: `Te invitaron al portal de ${org?.name ?? 'Selladores Cobian'}`,
      organization_name: org?.name ?? null,
    },
  };
  const safeEmail = asciiSafe(cleanEmail);
  const safeOptions = deepAsciiSafe(inviteOptions);

  // TEMP DEBUG (remove once invite flow is stable): dump full payload so we
  // can locate any remaining non-ASCII char that breaks the ByteString check.
  const _debugPayload = { email: safeEmail, options: safeOptions };
  const _debugString = JSON.stringify(_debugPayload);
  console.log('[invite-debug] orgId:', orgId, 'length:', _debugString.length);
  console.log('[invite-debug] payload:', _debugString);
  for (let i = 0; i < _debugString.length; i++) {
    const code = _debugString.charCodeAt(i);
    if (code > 127) {
      console.log(
        `[invite-debug] non-ASCII @${i}: "${_debugString[i]}" (U+${code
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

  const { error: profileErr } = await admin
    .from('profiles')
    .upsert(
      {
        id: data.user.id,
        organization_id: orgId,
        full_name: cleanName,
        role,
      },
      { onConflict: 'id' },
    );
  if (profileErr) {
    return { ok: false, error: profileErr.message };
  }

  revalidatePath(`/admin/organizaciones/${orgId}/usuarios`);
  revalidatePath(`/admin/organizaciones/${orgId}`);
  return { ok: true };
}
