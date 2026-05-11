'use client';

import { useState } from 'react';
import { Trash2 } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { es } from '@/lib/i18n/es';
import { deleteOrganization } from './actions';

export function DeleteOrgButton({
  orgId,
  orgName,
  counts,
}: {
  orgId: string;
  orgName: string;
  counts: { users: number; properties: number; zones: number; tickets: number };
}) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleDelete() {
    setError(null);
    setLoading(true);
    try {
      await deleteOrganization(orgId);
    } catch (err) {
      setError((err as Error).message);
      setLoading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="destructive">
          <Trash2 className="h-4 w-4" />
          {es.admin.common.delete}
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{es.admin.organizations.deleteConfirmTitle}</DialogTitle>
          <DialogDescription asChild>
            <div className="space-y-2">
              <p className="font-medium text-foreground">{orgName}</p>
              <p>{es.admin.organizations.deleteCascade(counts)}</p>
              <p className="text-xs">{es.admin.organizations.deleteUndo}</p>
            </div>
          </DialogDescription>
        </DialogHeader>
        {error && <p className="text-sm text-destructive">{error}</p>}
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={() => setOpen(false)} disabled={loading}>
            {es.admin.common.no}
          </Button>
          <Button variant="destructive" onClick={handleDelete} disabled={loading}>
            {loading ? es.common.saving : es.admin.common.yes}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
