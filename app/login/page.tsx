import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { es } from '@/lib/i18n/es';
import { AuthSplitShell } from '@/components/auth-split-shell';
import { LoginForm } from './login-form';

export default async function LoginPage() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (user) redirect('/dashboard');

  return (
    <AuthSplitShell
      tagline="Portal de impermeabilización y mantenimiento profesional."
      footer={
        <>
          ¿Problemas para entrar? Escribe a{' '}
          <a
            className="font-medium text-foreground underline-offset-4 hover:underline"
            href="mailto:soporte@selladorescobian.com"
          >
            soporte@selladorescobian.com
          </a>
        </>
      }
    >
      <header className="space-y-1.5">
        <h1 className="text-2xl font-semibold tracking-tight">{es.login.title}</h1>
        <p className="text-sm text-muted-foreground">{es.login.subtitle}</p>
      </header>
      <LoginForm />
    </AuthSplitShell>
  );
}
