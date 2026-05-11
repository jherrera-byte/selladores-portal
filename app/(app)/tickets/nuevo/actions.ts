'use server';

import { requireProfile } from '@/lib/auth';
import { notifyTicketCreated } from '@/lib/email/notify';

// Thin notify-only action. The ticket insert still happens client-side from
// new-ticket-form.tsx (so file uploads stay in the browser); this action is
// called fire-and-forget right after a successful insert so staff get an email.
export async function notifyTicketCreatedAction(ticketId: string): Promise<void> {
  await requireProfile();
  try {
    await notifyTicketCreated(ticketId);
  } catch (err) {
    console.error('[notify] notifyTicketCreatedAction', err);
  }
}
