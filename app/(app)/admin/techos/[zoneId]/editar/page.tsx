import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ChevronRight, Plus } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { requireStaff } from '@/lib/auth';
import { es } from '@/lib/i18n/es';
import { EditZoneForm } from './edit-zone-form';

export default async function EditZonePage({ params }: { params: { zoneId: string } }) {
  const { supabase } = await requireStaff();

  const { data: zone } = await supabase
    .from('roof_zones')
    .select('*, properties!inner(id, name)')
    .eq('id', params.zoneId)
    .maybeSingle();

  if (!zone) notFound();
  const z = zone as any;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-1 text-sm text-muted-foreground">
        <Link href="/admin/propiedades" className="hover:underline">
          {es.admin.properties.title}
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link href={`/admin/propiedades/${z.properties.id}/editar`} className="hover:underline">
          {z.properties.name}
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="text-foreground">{z.name}</span>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold tracking-tight">{z.name}</h1>
        <Button asChild>
          <Link href={`/admin/techos/${z.id}/inspecciones/nueva`}>
            <Plus className="h-4 w-4" />
            {es.admin.zones.addInspection}
          </Link>
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{es.admin.zones.editTitle}</CardTitle>
        </CardHeader>
        <CardContent>
          <EditZoneForm
            zoneId={z.id}
            initial={{
              name: z.name,
              area_sqm: Number(z.area_sqm),
              system_manufacturer: z.system_manufacturer,
              system_product: z.system_product,
              system_category: z.system_category,
              install_date: z.install_date,
              warranty_years: z.warranty_years,
              installer: z.installer,
              notes: z.notes,
            }}
          />
        </CardContent>
      </Card>
    </div>
  );
}
