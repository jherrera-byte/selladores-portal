'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { es } from '@/lib/i18n/es';
import type { TicketStatus } from '@/lib/types/database';
import { updateTicket } from './actions';

const UNASSIGNED = '__unassigned__';

export function TicketAdminActions({
  ticketId,
  initial,
  staffOptions,
}: {
  ticketId: string;
  initial: {
    status: TicketStatus;
    assigned_to: string | null;
    resolution_notes: string | null;
  };
  staffOptions: { id: string; full_name: string }[];
}) {
  const router = useRouter();
  const [status, setStatus] = useState<TicketStatus>(initial.status);
  const [assignedTo, setAssignedTo] = useState<string>(initial.assigned_to ?? UNASSIGNED);
  const [notes, setNotes] = useState<string>(initial.resolution_notes ?? '');
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      try {
        await updateTicket(ticketId, {
          status,
          assigned_to: assignedTo === UNASSIGNED ? null : assignedTo,
          resolution_notes: notes.trim() || null,
        });
        router.refresh();
      } catch (err) {
        setError((err as Error).message);
      }
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="status">{es.admin.tickets.actions.status}</Label>
          <Select value={status} onValueChange={(v) => setStatus(v as TicketStatus)}>
            <SelectTrigger id="status">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="abierto">{es.statuses.abierto}</SelectItem>
              <SelectItem value="programado">{es.statuses.programado}</SelectItem>
              <SelectItem value="en_progreso">{es.statuses.en_progreso}</SelectItem>
              <SelectItem value="cerrado">{es.statuses.cerrado}</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="assignee">{es.admin.tickets.actions.assignee}</Label>
          <Select value={assignedTo} onValueChange={setAssignedTo}>
            <SelectTrigger id="assignee">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={UNASSIGNED}>{es.admin.tickets.actions.unassigned}</SelectItem>
              {staffOptions.map((s) => (
                <SelectItem key={s.id} value={s.id}>
                  {s.full_name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="notes">{es.admin.tickets.actions.resolutionNotes}</Label>
        <Textarea
          id="notes"
          rows={4}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder={es.admin.tickets.actions.resolutionPlaceholder}
        />
      </div>

      {error && <p className="text-sm text-destructive">{error}</p>}

      <Button type="submit" disabled={pending}>
        {pending ? es.admin.tickets.actions.saving : es.admin.tickets.actions.save}
      </Button>
    </form>
  );
}
