import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { es } from '@/lib/i18n/es';
import { AuthSplitShell } from '@/components/auth-split-shell';
import { SetPasswordForm } from './set-password-form';

export default async function CompletarInvitacionPage() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect('/login?error=invite_expired');

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .maybeSingle();

  const role = (profile?.role as 'staff' | 'client_admin' | 'client_viewer' | undefined) ?? 'client_viewer';

  return (
    <AuthSplitShell tagline="Bienvenido al portal de Selladores Cobian.">
      <header className="space-y-1.5">
        <h1 className="text-2xl font-semibold tracking-tight">{es.setPassword.title}</h1>
        <p className="text-sm text-muted-foreground">{es.setPassword.welcome}</p>
      </header>
      <SetPasswordForm email={user.email ?? ''} role={role} />
    </AuthSplitShell>
  );
}
