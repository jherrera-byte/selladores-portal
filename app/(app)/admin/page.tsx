import Link from 'next/link';
import { addMonths, formatISO, startOfMonth } from 'date-fns';
import {
  Building,
  Building2,
  ClipboardList,
  FileSearch,
  Plus,
  ShieldAlert,
  Square,
  Users,
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { StatCard } from '@/components/stat-card';
import { TicketStatusBadge } from '@/components/ticket-badges';
import { requireStaff } from '@/lib/auth';
import { es } from '@/lib/i18n/es';
import { formatDate, formatNumber } from '@/lib/format';

export default async function AdminDashboardPage() {
  const { supabase } = await requireStaff();

  const todayISO = formatISO(new Date(), { representation: 'date' });
  const horizonISO = formatISO(addMonths(new Date(), 12), { representation: 'date' });
  const monthStartISO = formatISO(startOfMonth(new Date()), { representation: 'date' });

  const [
    orgsRes,
    propsRes,
    zonesRes,
    openTicketsRes,
    inspectionsMonthRes,
    expiringRes,
    recentInspectionsRes,
    recentTicketsRes,
  ] = await Promise.all([
    supabase.from('organizations').select('id', { count: 'exact', head: true }),
    supabase.from('properties').select('id', { count: 'exact', head: true }),
    supabase.from('roof_zones').select('id, area_sqm'),
    supabase.from('tickets').select('id', { count: 'exact', head: true }).neq('status', 'cerrado'),
    supabase
      .from('inspections')
      .select('id', { count: 'exact', head: true })
      .gte('inspection_date', monthStartISO),
    supabase
      .from('roof_zones')
      .select('id', { count: 'exact', head: true })
      .gte('warranty_expiry_date', todayISO)
      .lte('warranty_expiry_date', horizonISO),
    supabase
      .from('inspections')
      .select(
        'id, inspection_date, summary, roof_zones!inner(id, name, properties!inner(id, name, organizations!inner(name)))',
      )
      .order('inspection_date', { ascending: false })
      .limit(8),
    supabase
      .from('tickets')
      .select(
        'id, title, status, priority, created_at, properties!inner(id, name), organizations!inner(name)',
      )
      .order('created_at', { ascending: false })
      .limit(8),
  ]);

  const totalArea = (zonesRes.data ?? []).reduce(
    (sum, z: { area_sqm: number }) => sum + Number(z.area_sqm ?? 0),
    0,
  );

  type Activity =
    | { kind: 'inspection'; id: string; date: string; client: string; title: string; href: string }
    | { kind: 'ticket'; id: string; date: string; client: string; title: string; href: string; status: string };

  const activity: Activity[] = [
    ...(recentInspectionsRes.data ?? []).map(
      (i: any): Activity => ({
        kind: 'inspection',
        id: i.id,
        date: i.inspection_date,
        client: i.roof_zones.properties.organizations.name,
        title: `${i.roof_zones.properties.name} — ${i.roof_zones.name}`,
        href: `/admin/techos/${i.roof_zones.id}/inspecciones/nueva`,
      }),
    ),
    ...(recentTicketsRes.data ?? []).map(
      (t: any): Activity => ({
        kind: 'ticket',
        id: t.id,
        date: t.created_at.slice(0, 10),
        client: t.organizations.name,
        title: t.title,
        href: `/admin/tickets/${t.id}`,
        status: t.status,
      }),
    ),
  ]
    .sort((a, b) => (a.date < b.date ? 1 : -1))
    .slice(0, 12);

  return (
    <div className="space-y-10">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">{es.admin.dashboard.title}</h1>
          <p className="mt-1.5 text-sm text-muted-foreground">{es.admin.dashboard.subtitle}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="outline">
            <Link href="/admin/organizaciones/nueva">
              <Plus className="h-4 w-4" />
              {es.admin.dashboard.newOrg}
            </Link>
          </Button>
          <Button asChild>
            <Link href="/admin/propiedades/nueva">
              <Plus className="h-4 w-4" />
              {es.admin.dashboard.newProperty}
            </Link>
          </Button>
        </div>
      </header>

      <section className="space-y-3">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Portafolio
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            icon={Building2}
            label={es.admin.dashboard.stats.organizations}
            value={orgsRes.count ?? 0}
          />
          <StatCard
            icon={Building}
            label={es.admin.dashboard.stats.properties}
            value={propsRes.count ?? 0}
          />
          <StatCard
            icon={Users}
            label={es.admin.dashboard.stats.roofZones}
            value={zonesRes.data?.length ?? 0}
          />
          <StatCard
            icon={Square}
            label={es.admin.dashboard.stats.totalArea}
            value={formatNumber(totalArea)}
            unit="m²"
          />
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Operaciones
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <StatCard
            icon={ClipboardList}
            label={es.admin.dashboard.stats.openTickets}
            value={openTicketsRes.count ?? 0}
          />
          <StatCard
            icon={FileSearch}
            label={es.admin.dashboard.stats.inspectionsThisMonth}
            value={inspectionsMonthRes.count ?? 0}
          />
          <StatCard
            icon={ShieldAlert}
            label={es.admin.dashboard.stats.warrantiesExpiring}
            value={expiringRes.count ?? 0}
          />
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          {es.admin.dashboard.recentActivity}
        </h2>
        <Card>
          <CardContent className="p-6">
            {activity.length === 0 ? (
              <p className="text-sm text-muted-foreground">{es.admin.dashboard.noActivity}</p>
            ) : (
              <ul className="-mx-2 divide-y divide-border/60">
                {activity.map((item) => {
                  const Icon = item.kind === 'inspection' ? FileSearch : ClipboardList;
                  return (
                    <li key={`${item.kind}-${item.id}`}>
                      <Link
                        href={item.href}
                        className="flex items-start gap-3 rounded-md px-2 py-3 transition-colors hover:bg-accent/60"
                      >
                        <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-soft text-brand">
                          <Icon className="h-4 w-4" />
                        </div>
                        <div className="flex flex-1 flex-wrap items-center justify-between gap-2">
                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium">{item.title}</p>
                            <p className="text-xs text-muted-foreground">{item.client}</p>
                          </div>
                          <div className="flex items-center gap-2">
                            {item.kind === 'ticket' && (
                              <TicketStatusBadge status={item.status as any} />
                            )}
                            <span className="text-xs text-muted-foreground">
                              {formatDate(item.date)}
                            </span>
                          </div>
                        </div>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
