import { es } from '@/lib/i18n/es';

// Translates the Supabase auth admin client's English error messages into
// the Spanish strings shown to staff in the invite flows. Anything we don't
// recognise falls through verbatim.
export function friendlyAuthError(msg: string): string {
  const m = msg.toLowerCase();
  if (m.includes('already') && m.includes('registered')) return es.errors.emailExists;
  if (m.includes('user already registered')) return es.errors.emailExists;
  if (m.includes('a user with this email')) return es.errors.emailExists;
  if (m.includes('invalid email')) return es.errors.emailInvalid;
  if (m.includes('rate limit')) return es.errors.rateLimit;
  return msg;
}
