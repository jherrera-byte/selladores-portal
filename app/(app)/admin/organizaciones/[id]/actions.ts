'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { requireStaff } from '@/lib/auth';

export async function updateOrganization(orgId: string, name: string, logoUrl: string | null) {
  await requireStaff();
  const supabase = createClient();
  const { error } = await supabase
    .from('organizations')
    .update({ name, logo_url: logoUrl })
    .eq('id', orgId);
  if (error) throw new Error(error.message);
  revalidatePath(`/admin/organizaciones/${orgId}`);
  revalidatePath('/admin/organizaciones');
}

export async function deleteOrganization(orgId: string) {
  await requireStaff();
  const supabase = createClient();
  const { error } = await supabase.from('organizations').delete().eq('id', orgId);
  if (error) throw new Error(error.message);
  revalidatePath('/admin/organizaciones');
  redirect('/admin/organizaciones');
}
