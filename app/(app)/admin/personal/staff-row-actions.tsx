'use client';

import { useState, useTransition } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { es } from '@/lib/i18n/es';
import { deactivateStaff, reactivateStaff, removeStaff } from './actions';

export function StaffRowActions({
  userId,
  isBanned,
}: {
  userId: string;
  isBanned: boolean;
}) {
  const [pending, startTransition] = useTransition();
  const [removeOpen, setRemoveOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function handleToggleActive() {
    setError(null);
    startTransition(async () => {
      const res = isBanned ? await reactivateStaff(userId) : await deactivateStaff(userId);
      if (!res.ok) setError(res.error);
    });
  }

  function handleRemove() {
    setError(null);
    startTransition(async () => {
      const res = await removeStaff(userId);
      if (!res.ok) setError(res.error);
      else setRemoveOpen(false);
    });
  }

  return (
    <div className="flex items-center justify-end gap-2">
      {error && <span className="text-xs text-destructive">{error}</span>}
      <Button
        size="sm"
        variant="outline"
        onClick={handleToggleActive}
        disabled={pending}
      >
        {isBanned ? es.admin.personal.reactivate : es.admin.personal.deactivate}
      </Button>
      <Dialog open={removeOpen} onOpenChange={setRemoveOpen}>
        <DialogTrigger asChild>
          <Button size="sm" variant="destructive" disabled={pending}>
            {es.admin.personal.remove}
          </Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{es.admin.personal.removeConfirm}</DialogTitle>
            <DialogDescription>{es.admin.organizations.deleteUndo}</DialogDescription>
          </DialogHeader>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setRemoveOpen(false)} disabled={pending}>
              {es.admin.common.no}
            </Button>
            <Button variant="destructive" onClick={handleRemove} disabled={pending}>
              {pending ? es.common.saving : es.admin.common.yes}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
