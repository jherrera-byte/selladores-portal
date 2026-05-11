import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ChevronRight, Plus } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { WarrantyBadge } from '@/components/warranty-badge';
import { requireStaff } from '@/lib/auth';
import { es } from '@/lib/i18n/es';
import { formatArea, formatDate } from '@/lib/format';
import { EditPropertyForm } from './edit-property-form';

export default async function EditPropertyPage({ params }: { params: { id: string } }) {
  const { supabase } = await requireStaff();

  const [propRes, orgsRes, zonesRes] = await Promise.all([
    supabase
      .from('properties')
      .select('*, organizations(name)')
      .eq('id', params.id)
      .maybeSingle(),
    supabase.from('organizations').select('id, name').order('name'),
    supabase.from('roof_zones').select('*').eq('property_id', params.id).order('name'),
  ]);

  if (!propRes.data) notFound();
  const property = propRes.data as any;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-1 text-sm text-muted-foreground">
        <Link href="/admin/propiedades" className="hover:underline">
          {es.admin.properties.title}
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="text-foreground">{property.name}</span>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{es.admin.properties.form.editTitle}</CardTitle>
        </CardHeader>
        <CardContent>
          <EditPropertyForm
            propertyId={property.id}
            organizations={orgsRes.data ?? []}
            initial={{
              organization_id: property.organization_id,
              name: property.name,
              brand: property.brand,
              address: property.address,
              city: property.city,
              country: property.country,
              photo_url: property.photo_url,
            }}
          />
        </CardContent>
      </Card>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">{es.roofZones.title}</h2>
          <Button asChild size="sm" variant="outline">
            <Link href={`/admin/propiedades/${property.id}/techos/nueva`}>
              <Plus className="h-4 w-4" />
              {es.admin.properties.addZone}
            </Link>
          </Button>
        </div>
        {(zonesRes.data?.length ?? 0) === 0 ? (
          <Card>
            <CardContent className="p-6 text-sm text-muted-foreground">
              {es.roofZones.empty}
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{es.roofZones.name}</TableHead>
                    <TableHead>{es.roofZones.product}</TableHead>
                    <TableHead>{es.roofZones.area}</TableHead>
                    <TableHead>{es.roofZones.installDate}</TableHead>
                    <TableHead>{es.roofZones.warranty}</TableHead>
                    <TableHead />
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {zonesRes.data!.map((z) => (
                    <TableRow key={z.id}>
                      <TableCell className="font-medium">{z.name}</TableCell>
                      <TableCell className="text-muted-foreground">{z.system_product}</TableCell>
                      <TableCell>{formatArea(z.area_sqm)}</TableCell>
                      <TableCell>{formatDate(z.install_date)}</TableCell>
                      <TableCell>
                        <WarrantyBadge expiryDate={z.warranty_expiry_date} />
                      </TableCell>
                      <TableCell className="text-right">
                        <Link
                          href={`/admin/techos/${z.id}/editar`}
                          className="text-sm text-brand hover:underline"
                        >
                          {es.common.edit}
                        </Link>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        )}
      </section>
    </div>
  );
}
