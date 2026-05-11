import { es } from '@/lib/i18n/es';
import { AuthSplitShell } from '@/components/auth-split-shell';
import { SetPasswordForm } from './set-password-form';

// Thin server shell — no session check here. The invite link arrives with
// either ?code=... or #access_token=..., which the client form bootstraps
// before showing the password fields. Running auth.getUser() server-side
// would redirect freshly-verified users to /login before the JS that
// establishes the session has a chance to run.
export default function CompletarInvitacionPage() {
  return (
    <AuthSplitShell tagline="Bienvenido al portal de Selladores Cobian.">
      <header className="space-y-1.5">
        <h1 className="text-2xl font-semibold tracking-tight">{es.setPassword.title}</h1>
        <p className="text-sm text-muted-foreground">{es.setPassword.welcome}</p>
      </header>
      <SetPasswordForm />
    </AuthSplitShell>
  );
}
