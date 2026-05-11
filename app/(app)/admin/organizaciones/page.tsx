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
import { requireStaff } from '@/lib/auth';
import { es } from '@/lib/i18n/es';
import { formatDate } from '@/lib/format';

export default async function AdminOrganizationsPage() {
  const { supabase } = await requireStaff();

  const { data: orgs } = await supabase
    .from('organizations')
    .select(
      'id, name, created_at, properties(id), profiles(id), tickets(id, status)',
    )
    .order('name');

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{es.admin.organizations.title}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{es.admin.organizations.subtitle}</p>
        </div>
        <Button asChild>
          <Link href="/admin/organizaciones/nueva">
            <Plus className="h-4 w-4" />
            {es.admin.organizations.new}
          </Link>
        </Button>
      </div>

      {(orgs?.length ?? 0) === 0 ? (
        <EmptyState title={es.admin.organizations.empty} />
      ) : (
        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{es.admin.organizations.columns.name}</TableHead>
                  <TableHead>{es.admin.organizations.columns.properties}</TableHead>
                  <TableHead>{es.admin.organizations.columns.users}</TableHead>
                  <TableHead>{es.admin.organizations.columns.openTickets}</TableHead>
                  <TableHead>{es.admin.organizations.columns.created}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {orgs!.map((o: any) => {
                  const openTickets = (o.tickets ?? []).filter(
                    (t: any) => t.status !== 'cerrado',
                  ).length;
                  return (
                    <TableRow key={o.id}>
                      <TableCell className="font-medium">
                        <Link
                          href={`/admin/organizaciones/${o.id}`}
                          className="hover:underline"
                        >
                          {o.name}
                        </Link>
                      </TableCell>
                      <TableCell>{o.properties?.length ?? 0}</TableCell>
                      <TableCell>{o.profiles?.length ?? 0}</TableCell>
                      <TableCell>{openTickets}</TableCell>
                      <TableCell className="text-muted-foreground">
                        {formatDate(o.created_at)}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
