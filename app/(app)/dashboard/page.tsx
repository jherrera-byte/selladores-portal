import Link from 'next/link';
import { redirect } from 'next/navigation';
import { addMonths, formatISO } from 'date-fns';
import { Building2, ClipboardList, FileSearch, ShieldAlert, Square } from 'lucide-react';
import { StatCard } from '@/components/stat-card';
import { Card, CardContent } from '@/components/ui/card';
import { TicketStatusBadge, TicketPriorityBadge } from '@/components/ticket-badges';
import { requireProfile } from '@/lib/auth';
import { es } from '@/lib/i18n/es';
import { formatDate, formatNumber } from '@/lib/format';

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: { error?: string };
}) {
  const { profile, supabase } = await requireProfile();
  // Staff users belong in /admin; /dashboard is client-only.
  if (profile.role === 'staff') redirect('/admin');
  const errorMessage = searchParams.error === 'staff_only' ? es.errors.staffOnly : null;

  const horizonISO = formatISO(addMonths(new Date(), 12), { representation: 'date' });
  const todayISO = formatISO(new Date(), { representation: 'date' });

  const [
    propertiesRes,
    roofZonesRes,
    openTicketsRes,
    expiringRes,
    recentInspectionsRes,
    recentTicketsRes,
  ] = await Promise.all([
    supabase
      .from('properties')
      .select('id', { count: 'exact', head: true })
      .eq('organization_id', profile.organization_id),
    supabase
      .from('roof_zones')
      .select('area_sqm, properties!inner(organization_id)')
      .eq('properties.organization_id', profile.organization_id),
    supabase
      .from('tickets')
      .select('id', { count: 'exact', head: true })
      .eq('organization_id', profile.organization_id)
      .neq('status', 'cerrado'),
    supabase
      .from('roof_zones')
      .select('id, properties!inner(organization_id)', { count: 'exact', head: true })
      .eq('properties.organization_id', profile.organization_id)
      .gte('warranty_expiry_date', todayISO)
      .lte('warranty_expiry_date', horizonISO),
    supabase
      .from('inspections')
      .select(
        'id, inspection_date, inspector_name, summary, roof_zones!inner(id, name, property_id, properties!inner(id, name, organization_id))',
      )
      .eq('roof_zones.properties.organization_id', profile.organization_id)
      .order('inspection_date', { ascending: false })
      .limit(5),
    supabase
      .from('tickets')
      .select('id, title, status, priority, created_at, property_id, properties!inner(name)')
      .eq('organization_id', profile.organization_id)
      .order('created_at', { ascending: false })
      .limit(5),
  ]);

  const totalAreaSqm = (roofZonesRes.data ?? []).reduce(
    (sum, z: { area_sqm: number }) => sum + Number(z.area_sqm ?? 0),
    0,
  );

  return (
    <div className="space-y-10">
      {errorMessage && (
        <div className="rounded-lg border border-warning/40 bg-warning/10 px-4 py-3 text-sm text-amber-900">
          {errorMessage}
        </div>
      )}

      <header>
        <h1 className="text-3xl font-semibold tracking-tight">
          {es.dashboard.greeting(profile.full_name.split(' ')[0])}
        </h1>
        <p className="mt-1.5 text-sm text-muted-foreground">{es.dashboard.subtitle}</p>
      </header>

      <section className="space-y-3">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Resumen
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            icon={Building2}
            label={es.dashboard.stats.properties}
            value={propertiesRes.count ?? 0}
          />
          <StatCard
            icon={Square}
            label={es.dashboard.stats.totalArea}
            value={formatNumber(totalAreaSqm)}
            unit="m²"
          />
          <StatCard
            icon={ClipboardList}
            label={es.dashboard.stats.openTickets}
            value={openTicketsRes.count ?? 0}
          />
          <StatCard
            icon={ShieldAlert}
            label={es.dashboard.stats.warrantiesExpiring}
            value={expiringRes.count ?? 0}
          />
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Actividad reciente
        </h2>
        <div className="grid gap-5 lg:grid-cols-2">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-semibold tracking-tight">
                  {es.dashboard.recentInspections}
                </h3>
                <Link className="text-sm font-medium text-brand hover:underline" href="/propiedades">
                  {es.dashboard.viewAll}
                </Link>
              </div>
              <div className="mt-4">
                {(recentInspectionsRes.data?.length ?? 0) === 0 ? (
                  <p className="text-sm text-muted-foreground">{es.dashboard.noInspections}</p>
                ) : (
                  <ul className="-mx-2 divide-y divide-border/60">
                    {recentInspectionsRes.data!.map((insp: any) => (
                      <li key={insp.id}>
                        <Link
                          href={`/propiedades/${insp.roof_zones.properties.id}/techos/${insp.roof_zones.id}`}
                          className="flex items-start gap-3 rounded-md px-2 py-3 transition-colors hover:bg-accent/60"
                        >
                          <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-soft text-brand">
                            <FileSearch className="h-4 w-4" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-3">
                              <span className="truncate text-sm font-medium">
                                {insp.roof_zones.properties.name} — {insp.roof_zones.name}
                              </span>
                              <span className="shrink-0 text-xs text-muted-foreground">
                                {formatDate(insp.inspection_date)}
                              </span>
                            </div>
                            <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
                              {insp.summary}
                            </p>
                          </div>
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-semibold tracking-tight">
                  {es.dashboard.recentTickets}
                </h3>
                <Link className="text-sm font-medium text-brand hover:underline" href="/tickets">
                  {es.dashboard.viewAll}
                </Link>
              </div>
              <div className="mt-4">
                {(recentTicketsRes.data?.length ?? 0) === 0 ? (
                  <p className="text-sm text-muted-foreground">{es.dashboard.noTickets}</p>
                ) : (
                  <ul className="-mx-2 divide-y divide-border/60">
                    {recentTicketsRes.data!.map((t: any) => (
                      <li key={t.id}>
                        <Link
                          href={`/tickets/${t.id}`}
                          className="flex items-start gap-3 rounded-md px-2 py-3 transition-colors hover:bg-accent/60"
                        >
                          <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-soft text-brand">
                            <ClipboardList className="h-4 w-4" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-3">
                              <span className="line-clamp-1 text-sm font-medium">{t.title}</span>
                              <TicketStatusBadge status={t.status} />
                            </div>
                            <div className="mt-1 flex items-center gap-2 text-xs text-muted-foreground">
                              <span className="truncate">{t.properties.name}</span>
                              <span>·</span>
                              <span>{formatDate(t.created_at)}</span>
                              <TicketPriorityBadge priority={t.priority} />
                            </div>
                          </div>
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </section>
    </div>
  );
}
