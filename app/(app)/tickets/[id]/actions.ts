'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { requireProfile } from '@/lib/auth';
import { notifyTicketCommentAdded } from '@/lib/email/notify';

type Result = { ok: true } | { ok: false; error: string };

export async function postClientComment(ticketId: string, body: string): Promise<Result> {
  const { profile } = await requireProfile();

  const cleanBody = body.trim();
  if (cleanBody.length === 0) {
    return { ok: false, error: 'El comentario no puede estar vacío.' };
  }

  const supabase = createClient();

  // RLS enforces org-scoping and is_internal=false. We still send is_internal
  // explicitly so the policy check doesn't fall back on the column default.
  const { error } = await supabase.from('ticket_comments').insert({
    ticket_id: ticketId,
    author_id: profile.id,
    body: cleanBody,
    is_internal: false,
  });
  if (error) return { ok: false, error: error.message };

  // Fire-and-forget — email failures must not block the user response.
  notifyTicketCommentAdded(ticketId, profile.id, cleanBody, false).catch((err) =>
    console.error('[notify] postClientComment', err),
  );

  revalidatePath(`/tickets/${ticketId}`);
  revalidatePath(`/admin/tickets/${ticketId}`);
  return { ok: true };
}
