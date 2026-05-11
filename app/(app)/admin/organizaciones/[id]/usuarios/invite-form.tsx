'use client';

import { useState, useTransition } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { es } from '@/lib/i18n/es';
import { inviteUserToOrg } from './actions';

type InviteRole = 'client_admin' | 'client_viewer';

export function InviteForm({ orgId }: { orgId: string }) {
  const [email, setEmail] = useState('');
  const [fullName, setFullName] = useState('');
  const [role, setRole] = useState<InviteRole>('client_viewer');
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    startTransition(async () => {
      const res = await inviteUserToOrg(orgId, email, fullName, role);
      if (res.ok) {
        setSuccess(es.admin.users.inviteForm.success);
        setEmail('');
        setFullName('');
      } else {
        setError(res.error);
      }
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="space-y-2">
          <Label htmlFor="fullName">{es.admin.users.inviteForm.fullName}</Label>
          <Input
            id="fullName"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder={es.admin.users.inviteForm.fullNamePlaceholder}
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="email">{es.admin.users.inviteForm.email}</Label>
          <Input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder={es.admin.users.inviteForm.emailPlaceholder}
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="role">{es.admin.users.inviteForm.role}</Label>
          <Select value={role} onValueChange={(v) => setRole(v as InviteRole)}>
            <SelectTrigger id="role">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="client_admin">{es.roles.client_admin}</SelectItem>
              <SelectItem value="client_viewer">{es.roles.client_viewer}</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {error && <p className="text-sm text-destructive">{error}</p>}
      {success && <p className="text-sm text-emerald-700">{success}</p>}

      <Button type="submit" disabled={pending}>
        {pending ? es.admin.users.inviteForm.submitting : es.admin.users.inviteForm.submit}
      </Button>
    </form>
  );
}
