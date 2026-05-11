import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ChevronRight } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { requireStaff } from '@/lib/auth';
import { es } from '@/lib/i18n/es';
import { NewZoneForm } from './new-zone-form';

export default async function NewZonePage({ params }: { params: { id: string } }) {
  const { supabase } = await requireStaff();

  const { data: property } = await supabase
    .from('properties')
    .select('id, name')
    .eq('id', params.id)
    .maybeSingle();
  if (!property) notFound();

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex items-center gap-1 text-sm text-muted-foreground">
        <Link href="/admin/propiedades" className="hover:underline">
          {es.admin.properties.title}
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link href={`/admin/propiedades/${property.id}/editar`} className="hover:underline">
          {property.name}
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="text-foreground">{es.admin.zones.newTitle}</span>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{es.admin.zones.newTitle}</CardTitle>
        </CardHeader>
        <CardContent>
          <NewZoneForm propertyId={property.id} />
        </CardContent>
      </Card>
    </div>
  );
}
