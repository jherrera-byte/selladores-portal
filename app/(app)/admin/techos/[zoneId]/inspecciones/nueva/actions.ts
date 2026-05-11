'use server';

import { requireStaff } from '@/lib/auth';
import { notifyInspectionLogged } from '@/lib/email/notify';

// Thin notify-only action. The inspection insert + file uploads stay in the
// browser; this action is called fire-and-forget right after a successful
// insert so the client's users get an email.
export async function notifyInspectionLoggedAction(inspectionId: string): Promise<void> {
  await requireStaff();
  try {
    await notifyInspectionLogged(inspectionId);
  } catch (err) {
    console.error('[notify] notifyInspectionLoggedAction', err);
  }
}
