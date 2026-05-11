'use client';

import { useState, useTransition } from 'react';
import { UserPlus } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { es } from '@/lib/i18n/es';
import { inviteStaff } from './actions';

export function InviteStaffButton() {
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState('');
  const [fullName, setFullName] = useState('');
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  function reset() {
    setEmail('');
    setFullName('');
    setError(null);
    setSuccess(null);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    startTransition(async () => {
      const res = await inviteStaff(email, fullName);
      if (res.ok) {
        setSuccess(es.admin.personal.inviteForm.success);
        setEmail('');
        setFullName('');
      } else {
        setError(res.error);
      }
    });
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) reset();
      }}
    >
      <DialogTrigger asChild>
        <Button>
          <UserPlus className="h-4 w-4" />
          {es.admin.personal.invite}
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{es.admin.personal.inviteForm.title}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="staff-name">{es.admin.personal.inviteForm.fullName}</Label>
            <Input
              id="staff-name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder={es.admin.personal.inviteForm.fullNamePlaceholder}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="staff-email">{es.admin.personal.inviteForm.email}</Label>
            <Input
              id="staff-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={es.admin.personal.inviteForm.emailPlaceholder}
              required
            />
          </div>

          {error && <p className="text-sm text-destructive">{error}</p>}
          {success && <p className="text-sm text-emerald-700">{success}</p>}

          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              {es.common.cancel}
            </Button>
            <Button type="submit" disabled={pending}>
              {pending
                ? es.admin.personal.inviteForm.submitting
                : es.admin.personal.inviteForm.submit}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
