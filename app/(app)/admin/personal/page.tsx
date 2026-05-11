import { Card, CardContent } from '@/components/ui/card';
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
import { InviteStaffButton } from './invite-form';
import { StaffRowActions } from './staff-row-actions';

export default async function AdminPersonalPage() {
  const { supabase, profile: currentProfile } = await requireStaff();

  // All staff profiles. RLS allows staff to read everything via
  // `profiles_staff_all`, so no extra filter is needed beyond role.
  const { data: staffProfiles } = await supabase
    .from('profiles')
    .select('id, full_name, role, created_at')
    .eq('role', 'staff')
    .order('created_at', { ascending: false });

  // Enrich with auth user data (email, last_sign_in_at, banned_until).
  const admin = createAdminClient();
  const { data: authData } = await admin.auth.admin.listUsers({ perPage: 200 });
  const usersById = new Map((authData?.users ?? []).map((u) => [u.id, u]));

  const rows = (staffProfiles ?? []).map((p) => {
    const u = usersById.get(p.id);
    const bannedUntilRaw =
      // The admin API surfaces banned_until as a top-level field on the user;
      // it is not always typed in older @supabase/supabase-js versions.
      (u as unknown as { banned_until?: string | null } | undefined)?.banned_until ?? null;
    const isBanned = !!bannedUntilRaw && new Date(bannedUntilRaw) > new Date();
    return {
      id: p.id,
      full_name: p.full_name,
      created_at: p.created_at,
      email: u?.email ?? '—',
      lastSignIn: u?.last_sign_in_at ?? null,
      pending: !u?.email_confirmed_at,
      isBanned,
      isSelf: p.id === currentProfile.id,
    };
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{es.admin.personal.title}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{es.admin.personal.subtitle}</p>
        </div>
        <InviteStaffButton />
      </div>

      {rows.length === 0 ? (
        <EmptyState title={es.admin.personal.empty} />
      ) : (
        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{es.admin.personal.columns.name}</TableHead>
                  <TableHead>{es.admin.personal.columns.email}</TableHead>
                  <TableHead>{es.admin.personal.columns.created}</TableHead>
                  <TableHead>{es.admin.personal.columns.lastSignIn}</TableHead>
                  <TableHead>{es.admin.personal.columns.status}</TableHead>
                  <TableHead className="text-right">{es.admin.personal.columns.actions}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((u) => (
                  <TableRow key={u.id}>
                    <TableCell className="font-medium">
                      {u.full_name}
                      {u.isSelf && (
                        <span className="ml-2 text-xs text-muted-foreground">(tú)</span>
                      )}
                    </TableCell>
                    <TableCell className="text-muted-foreground">{u.email}</TableCell>
                    <TableCell className="text-muted-foreground">
                      {formatDate(u.created_at)}
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {u.lastSignIn ? formatDate(u.lastSignIn) : es.tickets.comments.neverSignedIn}
                    </TableCell>
                    <TableCell>
                      {u.isBanned ? (
                        <Badge variant="muted">{es.admin.personal.deactivated}</Badge>
                      ) : u.pending ? (
                        <Badge variant="warning">{es.admin.users.pending}</Badge>
                      ) : (
                        <Badge variant="success">{es.admin.users.active}</Badge>
                      )}
                    </TableCell>
                    <TableCell>
                      {u.isSelf ? (
                        <span className="block text-right text-xs text-muted-foreground">—</span>
                      ) : (
                        <StaffRowActions userId={u.id} isBanned={u.isBanned} />
                      )}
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
