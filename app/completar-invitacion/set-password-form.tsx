'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { createClient } from '@/lib/supabase/client';
import { es } from '@/lib/i18n/es';

type BootstrapState =
  | { status: 'loading' }
  | { status: 'ready'; email: string; role: 'staff' | 'client_admin' | 'client_viewer' }
  | { status: 'expired' };

export function SetPasswordForm() {
  const router = useRouter();
  const [state, setState] = useState<BootstrapState>({ status: 'loading' });
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function bootstrap() {
      const supabase = createClient();

      // Implicit flow: tokens arrive in #access_token=...&refresh_token=...
      if (typeof window !== 'undefined' && window.location.hash) {
        const params = new URLSearchParams(window.location.hash.slice(1));
        const access_token = params.get('access_token');
        const refresh_token = params.get('refresh_token');
        if (access_token && refresh_token) {
          const { error: setErr } = await supabase.auth.setSession({
            access_token,
            refresh_token,
          });
          if (!setErr) {
            window.history.replaceState(
              null,
              '',
              window.location.pathname + window.location.search,
            );
          }
        }
      }

      // PKCE flow: ?code=... is exchanged for a session.
      if (typeof window !== 'undefined') {
        const search = new URLSearchParams(window.location.search);
        const code = search.get('code');
        if (code) {
          const { error: exErr } = await supabase.auth.exchangeCodeForSession(code);
          if (!exErr) {
            search.delete('code');
            const cleaned = search.toString();
            window.history.replaceState(
              null,
              '',
              window.location.pathname + (cleaned ? `?${cleaned}` : ''),
            );
          }
        }
      }

      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (cancelled) return;
      if (!user) {
        setState({ status: 'expired' });
        return;
      }
      const { data: profile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .maybeSingle();
      const role =
        (profile?.role as 'staff' | 'client_admin' | 'client_viewer' | undefined) ??
        'client_viewer';
      setState({ status: 'ready', email: user.email ?? '', role });
    }
    bootstrap();
    return () => {
      cancelled = true;
    };
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (state.status !== 'ready') return;
    setError(null);

    if (password.length < 8) {
      setError(es.profile.passwordTooShort);
      return;
    }
    if (password !== confirm) {
      setError(es.profile.passwordsDontMatch);
      return;
    }

    setSubmitting(true);
    const supabase = createClient();
    const { error: updateError } = await supabase.auth.updateUser({ password });
    if (updateError) {
      setError(updateError.message);
      setSubmitting(false);
      return;
    }

    router.push(state.role === 'staff' ? '/admin' : '/dashboard');
    router.refresh();
  }

  if (state.status === 'loading') {
    return <p className="text-sm text-muted-foreground">{es.common.loading}</p>;
  }

  if (state.status === 'expired') {
    return <p className="text-sm text-destructive">{es.errors.inviteExpired}</p>;
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="email">{es.setPassword.email}</Label>
        <Input id="email" type="email" value={state.email} readOnly disabled />
      </div>
      <div className="space-y-2">
        <Label htmlFor="new-password">{es.setPassword.password}</Label>
        <Input
          id="new-password"
          type="password"
          autoComplete="new-password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="confirm-password">{es.setPassword.confirm}</Label>
        <Input
          id="confirm-password"
          type="password"
          autoComplete="new-password"
          required
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
        />
      </div>
      {error && <p className="text-sm text-destructive">{error}</p>}
      <Button type="submit" className="h-11 w-full text-sm" disabled={submitting}>
        {submitting ? es.setPassword.submitting : es.setPassword.submit}
      </Button>
    </form>
  );
}
