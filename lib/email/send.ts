import 'server-only';
import { getResendClient } from './client';

export type SendEmailInput = {
  to: string | string[];
  subject: string;
  html: string;
  text?: string;
  replyTo?: string | string[];
};

export type SendEmailResult =
  | { success: true; id: string }
  | { success: false; error: string };

export async function sendEmail(input: SendEmailInput): Promise<SendEmailResult> {
  const recipients = Array.isArray(input.to) ? input.to.filter(Boolean) : [input.to].filter(Boolean);
  if (recipients.length === 0) {
    return { success: false, error: 'No recipients provided' };
  }

  const client = getResendClient();
  if (!client) {
    console.warn('[email] RESEND_API_KEY missing — skipping send', { subject: input.subject });
    return { success: false, error: 'RESEND_API_KEY missing' };
  }

  const fromEmail = process.env.RESEND_FROM_EMAIL ?? 'onboarding@resend.dev';
  const fromName = process.env.RESEND_FROM_NAME ?? 'Selladores Cobian';
  const from = `${fromName} <${fromEmail}>`;

  try {
    const { data, error } = await client.emails.send({
      from,
      to: recipients,
      subject: input.subject,
      html: input.html,
      text: input.text,
      replyTo: input.replyTo,
    });
    if (error) {
      console.error('[email] Resend error', { subject: input.subject, error });
      return { success: false, error: error.message ?? 'Resend error' };
    }
    return { success: true, id: data?.id ?? '' };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error('[email] send threw', { subject: input.subject, message });
    return { success: false, error: message };
  }
}
