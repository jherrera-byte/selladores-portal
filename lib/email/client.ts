import 'server-only';
import { Resend } from 'resend';

let cached: Resend | null = null;

export function getResendClient(): Resend | null {
  if (cached) return cached;
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return null;
  cached = new Resend(apiKey);
  return cached;
}
