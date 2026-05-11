import { Building2 } from 'lucide-react';
import { EmptyState } from '@/components/empty-state';
import { PropertyCard } from '@/components/property-card';
import { requireProfile } from '@/lib/auth';
import { es } from '@/lib/i18n/es';
import { PropertiesSearchBar } from './properties-search-bar';

export default async function PropertiesPage({
  searchParams,
}: {
  searchParams: { q?: string };
}) {
  const { profile, supabase } = await requireProfile();
  const q = (searchParams.q ?? '').trim();

  const { data: properties } = await supabase
    .from('properties')
    .select(
      'id, name, brand, city, country, photo_url, roof_zones(id, area_sqm, inspections(inspection_date)), tickets(id, status)',
    )
    .eq('organization_id', profile.organization_id)
    .order('name');

  const filtered = (properties ?? []).filter((p: any) => {
    if (!q) return true;
    const haystack = `${p.name} ${p.brand ?? ''} ${p.city} ${p.country}`.toLowerCase();
    return haystack.includes(q.toLowerCase());
  });

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl font-semibold tracking-tight">{es.properties.title}</h1>
        <p className="mt-1.5 text-sm text-muted-foreground">{es.properties.subtitle}</p>
      </header>

      <PropertiesSearchBar initialQuery={q} />

      {filtered.length === 0 ? (
        <EmptyState
          icon={Building2}
          title={q ? 'Sin resultados para tu búsqueda.' : es.properties.empty}
          description={
            q
              ? 'Prueba con otro nombre, ciudad o marca.'
              : 'Cuando tu administrador registre una propiedad aparecerá aquí.'
          }
        />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((p: any) => {
            const zones = p.roof_zones ?? [];
            const totalArea = zones.reduce(
              (sum: number, z: any) => sum + Number(z.area_sqm ?? 0),
              0,
            );
            const inspections = zones.flatMap((z: any) => z.inspections ?? []);
            const lastInspection = inspections
              .map((i: any) => i.inspection_date as string)
              .sort()
              .reverse()[0];
            const openTickets = (p.tickets ?? []).filter(
              (t: any) => t.status !== 'cerrado',
            ).length;

            return (
              <PropertyCard
                key={p.id}
                href={`/propiedades/${p.id}`}
                property={{
                  id: p.id,
                  name: p.name,
                  brand: p.brand,
                  city: p.city,
                  country: p.country,
                  photo_url: p.photo_url,
                  zoneCount: zones.length,
                  totalAreaSqm: totalArea,
                  lastInspectionDate: lastInspection ?? null,
                  openTicketCount: openTickets,
                }}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}
