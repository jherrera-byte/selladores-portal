import Link from 'next/link';
import { Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { EmptyState } from '@/components/empty-state';
import { TicketStatusBadge, TicketPriorityBadge } from '@/components/ticket-badges';
import { requireProfile } from '@/lib/auth';
import { es } from '@/lib/i18n/es';
import { formatDate } from '@/lib/format';
import type { TicketPriority, TicketStatus } from '@/lib/types/database';
import { TicketsFilterBar } from './filter-bar';

const STATUSES: TicketStatus[] = ['abierto', 'programado', 'en_progreso', 'cerrado'];
const PRIORITIES: TicketPriority[] = ['baja', 'media', 'alta', 'urgente'];

export default async function TicketsPage({
  searchParams,
}: {
  searchParams: { status?: string; priority?: string; property?: string };
}) {
  const { profile, supabase } = await requireProfile();

  const statusFilter = STATUSES.includes(searchParams.status as TicketStatus)
    ? (searchParams.status as TicketStatus)
    : undefined;
  const priorityFilter = PRIORITIES.includes(searchParams.priority as TicketPriority)
    ? (searchParams.priority as TicketPriority)
    : undefined;
  const propertyFilter = searchParams.property || undefined;

  let query = supabase
    .from('tickets')
    .select('id, title, status, priority, created_at, properties!inner(id, name), roof_zones(id, name)')
    .eq('organization_id', profile.organization_id)
    .order('created_at', { ascending: false });

  if (statusFilter) query = query.eq('status', statusFilter);
  if (priorityFilter) query = query.eq('priority', priorityFilter);
  if (propertyFilter) query = query.eq('property_id', propertyFilter);

  const [ticketsRes, propertiesRes] = await Promise.all([
    query,
    supabase
      .from('properties')
      .select('id, name')
      .eq('organization_id', profile.organization_id)
      .order('name'),
  ]);

  const tickets = ticketsRes.data ?? [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{es.tickets.title}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{es.tickets.subtitle}</p>
        </div>
        <Button asChild>
          <Link href="/tickets/nuevo">
            <Plus className="h-4 w-4" />
            {es.tickets.new}
          </Link>
        </Button>
      </div>

      <TicketsFilterBar
        properties={propertiesRes.data ?? []}
        initial={{ status: statusFilter, priority: priorityFilter, property: propertyFilter }}
      />

      {tickets.length === 0 ? (
        <EmptyState title={es.tickets.empty} />
      ) : (
        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{es.tickets.columns.title}</TableHead>
                  <TableHead>{es.tickets.columns.property}</TableHead>
                  <TableHead>{es.tickets.columns.zone}</TableHead>
                  <TableHead>{es.tickets.columns.priority}</TableHead>
                  <TableHead>{es.tickets.columns.status}</TableHead>
                  <TableHead>{es.tickets.columns.created}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {tickets.map((t: any) => (
                  <TableRow key={t.id}>
                    <TableCell className="font-medium">
                      <Link href={`/tickets/${t.id}`} className="hover:underline">
                        {t.title}
                      </Link>
                    </TableCell>
                    <TableCell className="text-muted-foreground">{t.properties.name}</TableCell>
                    <TableCell className="text-muted-foreground">
                      {t.roof_zones?.name ?? '—'}
                    </TableCell>
                    <TableCell>
                      <TicketPriorityBadge priority={t.priority} />
                    </TableCell>
                    <TableCell>
                      <TicketStatusBadge status={t.status} />
                    </TableCell>
                    <TableCell className="text-muted-foreground">{formatDate(t.created_at)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
