import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ChevronRight } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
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
import { createAdminClient } from '@/lib/supabase/admin';
import { es } from '@/lib/i18n/es';
import { formatDate } from '@/lib/format';
import type { Role } from '@/lib/types/database';
import { InviteForm } from './invite-form';

export default async function OrgUsersPage({ params }: { params: { id: string } }) {
  const { supabase } = await requireStaff();

  const { data: org } = await supabase
    .from('organizations')
    .select('id, name')
    .eq('id', params.id)
    .maybeSingle();
  if (!org) notFound();

  // Profiles in this org.
  const { data: profiles } = await supabase
    .from('profiles')
    .select('id, full_name, role, created_at')
    .eq('organization_id', org.id)
    .order('created_at', { ascending: false });

  // Match auth.users via the admin client to enrich with email + invite status.
  const admin = createAdminClient();
  const { data: authData } = await admin.auth.admin.listUsers({ perPage: 200 });
  const usersById = new Map((authData?.users ?? []).map((u) => [u.id, u]));

  const enriched = (profiles ?? []).map((p) => {
    const u = usersById.get(p.id);
    return {
      id: p.id,
      full_name: p.full_name,
      role: p.role as Role,
      created_at: p.created_at,
      email: u?.email ?? '—',
      pending: !u?.email_confirmed_at,
    };
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-1 text-sm text-muted-foreground">
        <Link href="/admin/organizaciones" className="hover:underline">
          {es.admin.organizations.title}
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link href={`/admin/organizaciones/${org.id}`} className="hover:underline">
          {org.name}
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="text-foreground">{es.admin.users.title}</span>
      </div>

      <div>
        <h1 className="text-2xl font-semibold tracking-tight">{es.admin.users.title}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{es.admin.users.subtitle}</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">{es.admin.users.inviteForm.title}</CardTitle>
        </CardHeader>
        <CardContent>
          <InviteForm orgId={org.id} />
        </CardContent>
      </Card>

      {enriched.length === 0 ? (
        <EmptyState title={es.admin.users.empty} />
      ) : (
        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{es.admin.users.columns.name}</TableHead>
                  <TableHead>{es.admin.users.columns.email}</TableHead>
                  <TableHead>{es.admin.users.columns.role}</TableHead>
                  <TableHead>{es.admin.users.columns.status}</TableHead>
                  <TableHead>{es.admin.users.columns.invitedAt}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {enriched.map((u) => (
                  <TableRow key={u.id}>
                    <TableCell className="font-medium">{u.full_name}</TableCell>
                    <TableCell className="text-muted-foreground">{u.email}</TableCell>
                    <TableCell className="text-muted-foreground">
                      {es.roles[u.role] ?? u.role}
                    </TableCell>
                    <TableCell>
                      {u.pending ? (
                        <Badge variant="warning">{es.admin.users.pending}</Badge>
                      ) : (
                        <Badge variant="success">{es.admin.users.active}</Badge>
                      )}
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
    </div>
  );
}
