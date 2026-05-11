import Link from 'next/link';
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
import { requireStaff } from '@/lib/auth';
import { es } from '@/lib/i18n/es';
import { formatDate } from '@/lib/format';
import type { TicketPriority, TicketStatus } from '@/lib/types/database';
import { AdminTicketsFilterBar } from './tickets-filter-bar';

const STATUSES: TicketStatus[] = ['abierto', 'programado', 'en_progreso', 'cerrado'];
const PRIORITIES: TicketPriority[] = ['baja', 'media', 'alta', 'urgente'];

export default async function AdminTicketsPage({
  searchParams,
}: {
  searchParams: { org?: string; status?: string; priority?: string };
}) {
  const { supabase } = await requireStaff();

  const orgFilter = searchParams.org || undefined;
  const statusFilter = STATUSES.includes(searchParams.status as TicketStatus)
    ? (searchParams.status as TicketStatus)
    : undefined;
  const priorityFilter = PRIORITIES.includes(searchParams.priority as TicketPriority)
    ? (searchParams.priority as TicketPriority)
    : undefined;

  let query = supabase
    .from('tickets')
    .select(
      'id, title, status, priority, created_at, properties!inner(name), organizations!inner(id, name), assigned_to, assignee:profiles!tickets_assigned_to_fkey(full_name)',
    )
    .order('created_at', { ascending: false });
  if (orgFilter) query = query.eq('organization_id', orgFilter);
  if (statusFilter) query = query.eq('status', statusFilter);
  if (priorityFilter) query = query.eq('priority', priorityFilter);

  const [ticketsRes, orgsRes] = await Promise.all([
    query,
    supabase.from('organizations').select('id, name').order('name'),
  ]);

  const tickets = ticketsRes.data ?? [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">{es.admin.tickets.title}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{es.admin.tickets.subtitle}</p>
      </div>

      <AdminTicketsFilterBar
        organizations={orgsRes.data ?? []}
        initial={{ org: orgFilter, status: statusFilter, priority: priorityFilter }}
      />

      {tickets.length === 0 ? (
        <EmptyState title={es.admin.tickets.empty} />
      ) : (
        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{es.admin.tickets.columns.title}</TableHead>
                  <TableHead>{es.admin.tickets.columns.client}</TableHead>
                  <TableHead>{es.admin.tickets.columns.property}</TableHead>
                  <TableHead>{es.admin.tickets.columns.priority}</TableHead>
                  <TableHead>{es.admin.tickets.columns.status}</TableHead>
                  <TableHead>{es.admin.tickets.columns.assignee}</TableHead>
                  <TableHead>{es.admin.tickets.columns.created}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {tickets.map((t: any) => (
                  <TableRow key={t.id}>
                    <TableCell className="font-medium">
                      <Link href={`/admin/tickets/${t.id}`} className="hover:underline">
                        {t.title}
                      </Link>
                    </TableCell>
                    <TableCell className="text-muted-foreground">{t.organizations?.name}</TableCell>
                    <TableCell className="text-muted-foreground">{t.properties?.name}</TableCell>
                    <TableCell>
                      <TicketPriorityBadge priority={t.priority} />
                    </TableCell>
                    <TableCell>
                      <TicketStatusBadge status={t.status} />
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {t.assignee?.full_name ?? '—'}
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
