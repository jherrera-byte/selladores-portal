import { Badge } from '@/components/ui/badge';
import { es } from '@/lib/i18n/es';
import type { TicketPriority, TicketStatus } from '@/lib/types/database';

type StatusVariant = 'info' | 'warning' | 'purple' | 'success';

const STATUS_VARIANT: Record<TicketStatus, StatusVariant> = {
  abierto: 'info',
  programado: 'warning',
  en_progreso: 'purple',
  cerrado: 'success',
};

export function TicketStatusBadge({ status }: { status: TicketStatus }) {
  return <Badge variant={STATUS_VARIANT[status]}>{es.statuses[status]}</Badge>;
}

const PRIORITY_VARIANT: Record<TicketPriority, 'muted' | 'info' | 'warning' | 'danger'> = {
  baja: 'muted',
  media: 'info',
  alta: 'warning',
  urgente: 'danger',
};

export function TicketPriorityBadge({ priority }: { priority: TicketPriority }) {
  return <Badge variant={PRIORITY_VARIANT[priority]}>{es.priorities[priority]}</Badge>;
}
