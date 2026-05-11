import Link from 'next/link';
import { Building, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/empty-state';
import { PropertyCard } from '@/components/property-card';
import { requireStaff } from '@/lib/auth';
import { es } from '@/lib/i18n/es';
import { PropertiesFilterBar } from './properties-filter-bar';

export default async function AdminPropertiesPage({
  searchParams,
}: {
  searchParams: { org?: string };
}) {
  const { supabase } = await requireStaff();

  const orgFilter = searchParams.org || undefined;

  const orgsRes = await supabase
    .from('organizations')
    .select('id, name')
    .order('name');

  let query = supabase
    .from('properties')
    .select(
      'id, name, brand, city, country, photo_url, created_at, organization_id, organizations(name), roof_zones(id, area_sqm, inspections(inspection_date)), tickets(id, status)',
    )
    .order('created_at', { ascending: false });
  if (orgFilter) query = query.eq('organization_id', orgFilter);

  const { data: properties } = await query;

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">{es.admin.properties.title}</h1>
          <p className="mt-1.5 text-sm text-muted-foreground">{es.admin.properties.subtitle}</p>
        </div>
        <Button asChild>
          <Link href="/admin/propiedades/nueva">
            <Plus className="h-4 w-4" />
            {es.admin.properties.new}
          </Link>
        </Button>
      </header>

      <PropertiesFilterBar organizations={orgsRes.data ?? []} initialOrg={orgFilter} />

      {(properties?.length ?? 0) === 0 ? (
        <EmptyState
          icon={Building}
          title={es.admin.properties.empty}
          description="Crea una nueva propiedad para empezar a registrar zonas e inspecciones."
        />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {properties!.map((p: any) => {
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
                href={`/admin/propiedades/${p.id}/editar`}
                property={{
                  id: p.id,
                  name: p.name,
                  brand: p.brand,
                  city: p.city,
                  country: p.country,
                  photo_url: p.photo_url,
                  organizationName: p.organizations?.name ?? null,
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
