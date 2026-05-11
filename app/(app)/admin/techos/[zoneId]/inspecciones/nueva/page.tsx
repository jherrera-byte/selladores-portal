import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ChevronRight } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { requireStaff } from '@/lib/auth';
import { es } from '@/lib/i18n/es';
import { NewInspectionForm } from './new-inspection-form';

export default async function NewInspectionPage({ params }: { params: { zoneId: string } }) {
  const { supabase } = await requireStaff();

  const { data: zone } = await supabase
    .from('roof_zones')
    .select('id, name, properties!inner(id, name)')
    .eq('id', params.zoneId)
    .maybeSingle();
  if (!zone) notFound();
  const z = zone as any;

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex items-center gap-1 text-sm text-muted-foreground">
        <Link href="/admin/propiedades" className="hover:underline">
          {es.admin.properties.title}
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link href={`/admin/propiedades/${z.properties.id}/editar`} className="hover:underline">
          {z.properties.name}
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link href={`/admin/techos/${z.id}/editar`} className="hover:underline">
          {z.name}
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="text-foreground">{es.admin.inspections.newTitle}</span>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{es.admin.inspections.newTitle}</CardTitle>
        </CardHeader>
        <CardContent>
          <NewInspectionForm zoneId={z.id} propertyId={z.properties.id} />
        </CardContent>
      </Card>
    </div>
  );
}
