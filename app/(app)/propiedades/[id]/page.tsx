import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Building2, ChevronRight, ClipboardList, FileSearch, MapPin } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { EmptyState } from '@/components/empty-state';
import { ManufacturerBadge } from '@/components/manufacturer-badge';
import { WarrantyBadge } from '@/components/warranty-badge';
import { requireProfile } from '@/lib/auth';
import { es } from '@/lib/i18n/es';
import { formatArea, formatDate } from '@/lib/format';

export default async function PropertyDetailPage({ params }: { params: { id: string } }) {
  const { profile, supabase } = await requireProfile();

  const { data: property } = await supabase
    .from('properties')
    .select('*')
    .eq('id', params.id)
    .eq('organization_id', profile.organization_id)
    .maybeSingle();
  if (!property) notFound();

  const [zonesRes, inspectionsRes, ticketsRes] = await Promise.all([
    supabase
      .from('roof_zones')
      .select('*')
      .eq('property_id', property.id)
      .order('name'),
    supabase
      .from('inspections')
      .select('id, inspection_date, summary, roof_zones!inner(id, name, property_id)')
      .eq('roof_zones.property_id', property.id)
      .order('inspection_date', { ascending: false })
      .limit(8),
    supabase
      .from('tickets')
      .select('id, title, created_at, status, priority')
      .eq('property_id', property.id)
      .order('created_at', { ascending: false })
      .limit(8),
  ]);

  const zones = zonesRes.data ?? [];
  const inspections = inspectionsRes.data ?? [];
  const tickets = ticketsRes.data ?? [];

  type TimelineItem =
    | { kind: 'inspection'; id: string; date: string; title: string; href: string }
    | { kind: 'ticket'; id: string; date: string; title: string; href: string };

  const timeline: TimelineItem[] = [
    ...inspections.map(
      (i: any): TimelineItem => ({
        kind: 'inspection',
        id: i.id,
        date: i.inspection_date,
        title: `Inspección — ${i.roof_zones.name}`,
        href: `/propiedades/${property.id}/techos/${i.roof_zones.id}`,
      }),
    ),
    ...tickets.map(
      (t: any): TimelineItem => ({
        kind: 'ticket',
        id: t.id,
        date: t.created_at.slice(0, 10),
        title: `Ticket — ${t.title}`,
        href: `/tickets/${t.id}`,
      }),
    ),
  ].sort((a, b) => (a.date < b.date ? 1 : -1));

  return (
    <div className="space-y-8">
      <nav
        aria-label="Breadcrumb"
        className="flex items-center gap-1 text-sm text-muted-foreground"
      >
        <Link href="/propiedades" className="hover:text-foreground hover:underline">
          {es.nav.properties}
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="text-foreground">{property.name}</span>
      </nav>

      {/* Hero */}
      <section className="relative overflow-hidden rounded-xl border bg-muted">
        <div className="relative aspect-[16/6] w-full bg-gradient-to-br from-muted to-muted/50 sm:aspect-[16/5]">
          {property.photo_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={property.photo_url}
              alt={property.name}
              className="absolute inset-0 h-full w-full object-cover"
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center text-muted-foreground/50">
              <Building2 className="h-16 w-16" />
            </div>
          )}
          {/* Dark gradient for legibility of overlaid text. */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-black/10" />
          <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div className="text-white">
                {property.brand && (
                  <Badge className="mb-3 bg-white/95 text-foreground hover:bg-white">
                    {property.brand}
                  </Badge>
                )}
                <h1 className="text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
                  {property.name}
                </h1>
                <div className="mt-2 flex items-center gap-1.5 text-sm text-white/85">
                  <MapPin className="h-4 w-4" aria-hidden />
                  <span>
                    {property.address}, {property.city}, {property.country}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Roof zones */}
      <section className="space-y-4">
        <div className="flex items-end justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold tracking-tight">{es.roofZones.title}</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {zones.length} {zones.length === 1 ? es.properties.roofZone : es.properties.roofZones}
            </p>
          </div>
        </div>

        {zones.length === 0 ? (
          <EmptyState title={es.roofZones.empty} />
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {zones.map((z) => (
              <Link
                key={z.id}
                href={`/propiedades/${property.id}/techos/${z.id}`}
                className="group focus-visible:outline-none"
              >
                <Card className="card-lift h-full focus-within:ring-2 focus-within:ring-ring">
                  <CardContent className="space-y-4 p-5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h3 className="truncate font-semibold leading-tight text-foreground group-hover:text-brand">
                          {z.name}
                        </h3>
                        <p className="mt-0.5 truncate text-sm text-muted-foreground">
                          {z.system_product}
                        </p>
                      </div>
                      <WarrantyBadge expiryDate={z.warranty_expiry_date} />
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <ManufacturerBadge manufacturer={z.system_manufacturer} />
                      {z.system_category && (
                        <span className="rounded-md bg-muted px-2 py-0.5 text-xs text-muted-foreground">
                          {z.system_category}
                        </span>
                      )}
                    </div>

                    <dl className="grid grid-cols-3 gap-3 border-t border-border/70 pt-3 text-xs">
                      <div>
                        <dt className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                          {es.roofZones.area}
                        </dt>
                        <dd className="mt-0.5 font-semibold text-foreground">
                          {formatArea(z.area_sqm)}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                          Instalación
                        </dt>
                        <dd className="mt-0.5 font-medium text-foreground">
                          {formatDate(z.install_date)}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                          {es.roofZones.expiry}
                        </dt>
                        <dd className="mt-0.5 font-medium text-foreground">
                          {formatDate(z.warranty_expiry_date)}
                        </dd>
                      </div>
                    </dl>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Recent activity */}
      <section className="space-y-4">
        <h2 className="text-xl font-semibold tracking-tight">Actividad reciente</h2>
        <Card>
          <CardContent className="p-6">
            {timeline.length === 0 ? (
              <p className="text-sm text-muted-foreground">Sin actividad registrada.</p>
            ) : (
              <ul className="-mx-2 divide-y divide-border/60">
                {timeline.map((item) => {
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
                        <div className="flex flex-1 items-center justify-between gap-3">
                          <span className="truncate text-sm font-medium">{item.title}</span>
                          <span className="shrink-0 text-xs text-muted-foreground">
                            {formatDate(item.date)}
                          </span>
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
