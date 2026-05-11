'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { es } from '@/lib/i18n/es';
import type { TicketPriority, TicketStatus } from '@/lib/types/database';

const ALL = '__all__';

export function TicketsFilterBar({
  properties,
  initial,
}: {
  properties: { id: string; name: string }[];
  initial: { status?: TicketStatus; priority?: TicketPriority; property?: string };
}) {
  const router = useRouter();
  const search = useSearchParams();

  function setParam(key: string, value: string | undefined) {
    const params = new URLSearchParams(search.toString());
    if (!value || value === ALL) params.delete(key);
    else params.set(key, value);
    router.push(`/tickets?${params.toString()}`);
  }

  const hasFilters = !!(initial.status || initial.priority || initial.property);

  return (
    <div className="flex flex-wrap items-center gap-3">
      <div className="w-44">
        <Select
          value={initial.status ?? ALL}
          onValueChange={(v) => setParam('status', v === ALL ? undefined : v)}
        >
          <SelectTrigger>
            <SelectValue placeholder={es.tickets.filterStatus} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>{es.tickets.filterStatus}: {es.common.all}</SelectItem>
            <SelectItem value="abierto">{es.statuses.abierto}</SelectItem>
            <SelectItem value="programado">{es.statuses.programado}</SelectItem>
            <SelectItem value="en_progreso">{es.statuses.en_progreso}</SelectItem>
            <SelectItem value="cerrado">{es.statuses.cerrado}</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="w-44">
        <Select
          value={initial.priority ?? ALL}
          onValueChange={(v) => setParam('priority', v === ALL ? undefined : v)}
        >
          <SelectTrigger>
            <SelectValue placeholder={es.tickets.filterPriority} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>{es.tickets.filterPriority}: {es.common.all}</SelectItem>
            <SelectItem value="baja">{es.priorities.baja}</SelectItem>
            <SelectItem value="media">{es.priorities.media}</SelectItem>
            <SelectItem value="alta">{es.priorities.alta}</SelectItem>
            <SelectItem value="urgente">{es.priorities.urgente}</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="w-64">
        <Select
          value={initial.property ?? ALL}
          onValueChange={(v) => setParam('property', v === ALL ? undefined : v)}
        >
          <SelectTrigger>
            <SelectValue placeholder={es.tickets.filterProperty} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>{es.tickets.filterProperty}: {es.common.all}</SelectItem>
            {properties.map((p) => (
              <SelectItem key={p.id} value={p.id}>
                {p.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {hasFilters && (
        <Button variant="ghost" size="sm" onClick={() => router.push('/tickets')}>
          Limpiar filtros
        </Button>
      )}
    </div>
  );
}
