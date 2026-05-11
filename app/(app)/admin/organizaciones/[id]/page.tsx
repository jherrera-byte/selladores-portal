import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Building, ChevronRight, Plus, Users } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { TicketStatusBadge, TicketPriorityBadge } from '@/components/ticket-badges';
import { requireStaff } from '@/lib/auth';
import { es } from '@/lib/i18n/es';
import { formatDate } from '@/lib/format';
import { OrgEditForm } from './org-edit-form';
import { DeleteOrgButton } from './delete-org-button';

export default async function AdminOrganizationDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const { supabase } = await requireStaff();

  const { data: org } = await supabase
    .from('organizations')
    .select('*')
    .eq('id', params.id)
    .maybeSingle();
  if (!org) notFound();

  const [propsRes, usersRes, ticketsRes, usersCountRes, ticketsCountRes] = await Promise.all([
    supabase
      .from('properties')
      .select('id, name, city, country')
      .eq('organization_id', org.id)
      .order('name'),
    supabase
      .from('profiles')
      .select('id, full_name, role, created_at')
      .eq('organization_id', org.id)
      .order('full_name'),
    supabase
      .from('tickets')
      .select('id, title, status, priority, created_at')
      .eq('organization_id', org.id)
      .order('created_at', { ascending: false })
      .limit(10),
    supabase
      .from('profiles')
      .select('id', { count: 'exact', head: true })
      .eq('organization_id', org.id),
    supabase
      .from('tickets')
      .select('id', { count: 'exact', head: true })
      .eq('organization_id', org.id),
  ]);

  const properties = propsRes.data ?? [];
  const users = usersRes.data ?? [];
  const tickets = ticketsRes.data ?? [];

  // roof_zones has no organization_id — count via property_id IN (...).
  // Skip the query (and report zero) when the org has no properties.
  const propertyIds = properties.map((p) => p.id);
  let zonesCount = 0;
  if (propertyIds.length > 0) {
    const { count } = await supabase
      .from('roof_zones')
      .select('id', { count: 'exact', head: true })
      .in('property_id', propertyIds);
    zonesCount = count ?? 0;
  }

  const cascadeCounts = {
    users: usersCountRes.count ?? 0,
    properties: properties.length,
    zones: zonesCount,
    tickets: ticketsCountRes.count ?? 0,
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-1 text-sm text-muted-foreground">
        <Link href="/admin/organizaciones" className="hover:underline">
          {es.admin.organizations.title}
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="text-foreground">{org.name}</span>
      </div>

      <div className="flex flex-wrap items-start justify-between gap-3">
        <h1 className="text-2xl font-semibold tracking-tight">{org.name}</h1>
        <div className="flex gap-2">
          <Button asChild variant="outline">
            <Link href={`/admin/organizaciones/${org.id}/usuarios`}>
              <Users className="h-4 w-4" />
              {es.admin.organizations.tabs.users}
            </Link>
          </Button>
          <DeleteOrgButton orgId={org.id} orgName={org.name} counts={cascadeCounts} />
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">{es.admin.organizations.form.editTitle}</CardTitle>
        </CardHeader>
        <CardContent>
          <OrgEditForm orgId={org.id} initialName={org.name} initialLogoUrl={org.logo_url} />
        </CardContent>
      </Card>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">{es.admin.organizations.tabs.properties}</h2>
          <Button asChild size="sm" variant="outline">
            <Link href="/admin/propiedades/nueva">
              <Plus className="h-4 w-4" />
              {es.admin.properties.new}
            </Link>
          </Button>
        </div>
        {properties.length === 0 ? (
          <Card>
            <CardContent className="p-6 text-sm text-muted-foreground">
              {es.admin.properties.empty}
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{es.admin.properties.columns.name}</TableHead>
                    <TableHead>{es.admin.properties.columns.location}</TableHead>
                    <TableHead />
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {properties.map((p) => (
                    <TableRow key={p.id}>
                      <TableCell className="font-medium">{p.name}</TableCell>
                      <TableCell className="text-muted-foreground">
                        {p.city}, {p.country}
                      </TableCell>
                      <TableCell className="text-right">
                        <Link
                          href={`/admin/propiedades/${p.id}/editar`}
                          className="text-sm text-brand hover:underline"
                        >
                          {es.common.edit}
                        </Link>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        )}
      </section>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">{es.admin.organizations.tabs.users}</h2>
          <Button asChild size="sm" variant="outline">
            <Link href={`/admin/organizaciones/${org.id}/usuarios`}>
              {es.admin.users.invite}
            </Link>
          </Button>
        </div>
        {users.length === 0 ? (
          <Card>
            <CardContent className="p-6 text-sm text-muted-foreground">
              {es.admin.users.empty}
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{es.admin.users.columns.name}</TableHead>
                    <TableHead>{es.admin.users.columns.role}</TableHead>
                    <TableHead>{es.admin.users.columns.invitedAt}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {users.map((u: any) => (
                    <TableRow key={u.id}>
                      <TableCell className="font-medium">{u.full_name}</TableCell>
                      <TableCell className="text-muted-foreground">
                        {(es.roles as Record<string, string>)[u.role] ?? u.role}
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {formatDate(u.created_at)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        )}
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">{es.admin.organizations.tabs.tickets}</h2>
        {tickets.length === 0 ? (
          <Card>
            <CardContent className="p-6 text-sm text-muted-foreground">
              {es.tickets.empty}
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{es.tickets.columns.title}</TableHead>
                    <TableHead>{es.tickets.columns.priority}</TableHead>
                    <TableHead>{es.tickets.columns.status}</TableHead>
                    <TableHead>{es.tickets.columns.created}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {tickets.map((t) => (
                    <TableRow key={t.id}>
                      <TableCell className="font-medium">
                        <Link href={`/admin/tickets/${t.id}`} className="hover:underline">
                          {t.title}
                        </Link>
                      </TableCell>
                      <TableCell>
                        <TicketPriorityBadge priority={t.priority} />
                      </TableCell>
                      <TableCell>
                        <TicketStatusBadge status={t.status} />
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {formatDate(t.created_at)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        )}
      </section>
    </div>
  );
}
