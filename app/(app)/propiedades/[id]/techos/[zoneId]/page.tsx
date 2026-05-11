import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ChevronRight, FileText } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { EmptyState } from '@/components/empty-state';
import { ManufacturerBadge } from '@/components/manufacturer-badge';
import { WarrantyBadge } from '@/components/warranty-badge';
import { WarrantyTimeline } from '@/components/warranty-timeline';
import { PhotoGallery } from '@/components/photo-gallery';
import { TicketStatusBadge, TicketPriorityBadge } from '@/components/ticket-badges';
import { requireProfile } from '@/lib/auth';
import { es } from '@/lib/i18n/es';
import {
  formatArea,
  formatDate,
  formatNumber,
  getWarrantyStatus,
  yearsBetween,
} from '@/lib/format';

export default async function RoofZoneDetailPage({
  params,
}: {
  params: { id: string; zoneId: string };
}) {
  const { profile, supabase } = await requireProfile();

  const { data: zone } = await supabase
    .from('roof_zones')
    .select('*, properties!inner(id, name, organization_id)')
    .eq('id', params.zoneId)
    .eq('property_id', params.id)
    .maybeSingle();
  if (!zone || (zone as any).properties.organization_id !== profile.organization_id) notFound();

  const z = zone as any;

  const [inspectionsRes, ticketsRes] = await Promise.all([
    supabase
      .from('inspections')
      .select('*, inspection_photos(id, photo_url, caption)')
      .eq('roof_zone_id', z.id)
      .order('inspection_date', { ascending: false }),
    supabase
      .from('tickets')
      .select('id, title, status, priority, created_at')
      .eq('roof_zone_id', z.id)
      .order('created_at', { ascending: false }),
  ]);

  const warrantyStatus = getWarrantyStatus(z.warranty_expiry_date);
  const yearsLeft = Math.max(0, yearsBetween(new Date().toISOString(), z.warranty_expiry_date));
  const yearsOver = Math.max(0, yearsBetween(z.warranty_expiry_date, new Date().toISOString()));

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
        <Link
          href={`/propiedades/${z.properties.id}`}
          className="hover:text-foreground hover:underline"
        >
          {z.properties.name}
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="text-foreground">{z.name}</span>
      </nav>

      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-3xl font-semibold tracking-tight">{z.name}</h1>
            <ManufacturerBadge manufacturer={z.system_manufacturer} />
          </div>
          <p className="mt-1.5 text-sm text-muted-foreground">{z.system_product}</p>
        </div>
        <WarrantyBadge status={warrantyStatus} />
      </header>

      <div className="grid gap-5 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Especificación del sistema</CardTitle>
          </CardHeader>
          <CardContent>
            <dl className="divide-y divide-border/70">
              <Row label={es.roofZones.manufacturer} value={z.system_manufacturer} />
              <Row label={es.roofZones.product} value={z.system_product} />
              <Row label={es.roofZones.category} value={z.system_category} />
              <Row
                label={es.roofZones.area}
                value={`${formatArea(z.area_sqm)} · ${formatNumber(z.area_sqft)} ft²`}
              />
              <Row label={es.roofZones.installer} value={z.installer} />
              {z.notes && <Row label={es.roofZones.notes} value={z.notes} />}
            </dl>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">{es.roofZones.timeline}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <WarrantyTimeline
              installDate={z.install_date}
              expiryDate={z.warranty_expiry_date}
              warrantyYears={z.warranty_years}
            />
            <p
              className={
                warrantyStatus === 'vencida'
                  ? 'text-sm font-medium text-danger'
                  : warrantyStatus === 'por_vencer'
                    ? 'text-sm font-medium text-amber-800'
                    : 'text-sm font-medium text-emerald-700'
              }
            >
              {warrantyStatus === 'vencida'
                ? es.roofZones.expired(yearsOver)
                : es.roofZones.yearsRemaining(yearsLeft)}
            </p>
          </CardContent>
        </Card>
      </div>

      <section className="space-y-4">
        <h2 className="text-xl font-semibold tracking-tight">{es.inspections.title}</h2>
        {(inspectionsRes.data?.length ?? 0) === 0 ? (
          <EmptyState title={es.inspections.empty} />
        ) : (
          <div className="space-y-4">
            {inspectionsRes.data!.map((insp: any) => (
              <Card key={insp.id}>
                <CardHeader className="flex flex-row items-start justify-between gap-3">
                  <div>
                    <CardTitle className="text-base">{formatDate(insp.inspection_date)}</CardTitle>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {es.inspections.by} {insp.inspector_name}
                    </p>
                  </div>
                  {insp.report_pdf_url && (
                    <a
                      href={insp.report_pdf_url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-sm font-medium text-brand hover:underline"
                    >
                      <FileText className="h-4 w-4" />
                      {es.inspections.viewReport}
                    </a>
                  )}
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-sm leading-relaxed">{insp.summary}</p>
                  {insp.inspection_photos?.length > 0 && (
                    <PhotoGallery
                      photos={insp.inspection_photos.map((p: any) => ({
                        src: p.photo_url,
                        caption: p.caption,
                      }))}
                    />
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-semibold tracking-tight">{es.roofZones.associatedTickets}</h2>
        {(ticketsRes.data?.length ?? 0) === 0 ? (
          <p className="text-sm text-muted-foreground">{es.tickets.empty}</p>
        ) : (
          <Card>
            <CardContent className="divide-y divide-border/70 p-0">
              {ticketsRes.data!.map((t) => (
                <Link
                  key={t.id}
                  href={`/tickets/${t.id}`}
                  className="flex items-center justify-between gap-3 p-4 transition-colors hover:bg-accent/60"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{t.title}</p>
                    <p className="text-xs text-muted-foreground">{formatDate(t.created_at)}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <TicketPriorityBadge priority={t.priority} />
                    <TicketStatusBadge status={t.status} />
                  </div>
                </Link>
              ))}
            </CardContent>
          </Card>
        )}
      </section>
    </div>
  );
}

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[140px_1fr] items-start gap-3 py-2.5 first:pt-0 last:pb-0">
      <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{label}</dt>
      <dd className="text-sm font-medium text-foreground">{value}</dd>
    </div>
  );
}
