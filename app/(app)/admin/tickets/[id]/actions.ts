'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { requireStaff } from '@/lib/auth';
import type { TicketStatus } from '@/lib/types/database';
import {
  notifyTicketCommentAdded,
  notifyTicketStatusChanged,
} from '@/lib/email/notify';

type Result = { ok: true } | { ok: false; error: string };

export async function postStaffComment(
  ticketId: string,
  body: string,
  isInternal: boolean,
): Promise<Result> {
  const { profile } = await requireStaff();

  const cleanBody = body.trim();
  if (cleanBody.length === 0) {
    return { ok: false, error: 'El comentario no puede estar vacío.' };
  }

  const supabase = createClient();
  const { error } = await supabase.from('ticket_comments').insert({
    ticket_id: ticketId,
    author_id: profile.id,
    body: cleanBody,
    is_internal: isInternal,
  });
  if (error) return { ok: false, error: error.message };

  // Internal comments stay internal — notify only on public ones.
  if (!isInternal) {
    notifyTicketCommentAdded(ticketId, profile.id, cleanBody, false).catch((err) =>
      console.error('[notify] postStaffComment', err),
    );
  }

  revalidatePath(`/admin/tickets/${ticketId}`);
  revalidatePath(`/tickets/${ticketId}`);
  return { ok: true };
}

export async function updateTicket(
  ticketId: string,
  patch: {
    status: TicketStatus;
    assigned_to: string | null;
    resolution_notes: string | null;
  },
) {
  const { profile } = await requireStaff();
  const supabase = createClient();

  // If status is being set to 'cerrado' and there's no closed_at, stamp it.
  // Read current row first so we don't accidentally overwrite an existing closed_at.
  const { data: current } = await supabase
    .from('tickets')
    .select('status, closed_at')
    .eq('id', ticketId)
    .single();

  const prevStatus = (current?.status ?? null) as TicketStatus | null;

  const update: Record<string, unknown> = {
    status: patch.status,
    assigned_to: patch.assigned_to,
    resolution_notes: patch.resolution_notes,
  };

  if (patch.status === 'cerrado' && !current?.closed_at) {
    update.closed_at = new Date().toISOString();
  }
  if (patch.status !== 'cerrado' && current?.closed_at) {
    update.closed_at = null;
  }

  const { error } = await supabase.from('tickets').update(update).eq('id', ticketId);
  if (error) throw new Error(error.message);

  if (prevStatus && prevStatus !== patch.status) {
    notifyTicketStatusChanged(ticketId, prevStatus, patch.status, profile.id).catch((err) =>
      console.error('[notify] updateTicket', err),
    );
  }

  revalidatePath(`/admin/tickets/${ticketId}`);
  revalidatePath('/admin/tickets');
}
