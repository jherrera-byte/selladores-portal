'use server';

import { revalidatePath } from 'next/cache';
import { createAdminClient } from '@/lib/supabase/admin';
import { requireStaff } from '@/lib/auth';
import { friendlyAuthError } from '@/lib/auth-errors';
import { es } from '@/lib/i18n/es';
import { asciiSafe } from '@/lib/text';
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

  const redirectTo = process.env.NEXT_PUBLIC_SITE_URL
    ? `${process.env.NEXT_PUBLIC_SITE_URL}/auth/callback?next=/completar-invitacion`
    : undefined;

  const { data, error } = await admin.auth.admin.inviteUserByEmail(cleanEmail, {
    redirectTo,
    data: {
      invite_subject: asciiSafe(`Te invitaron al portal de ${org?.name ?? 'Selladores Cobian'}`),
      organization_name: org?.name ? asciiSafe(org.name) : null,
    },
  });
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
