import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { requireStaff } from '@/lib/auth';
import { es } from '@/lib/i18n/es';
import { NewPropertyForm } from './new-property-form';

export default async function NewPropertyPage() {
  const { supabase } = await requireStaff();

  const { data: orgs } = await supabase
    .from('organizations')
    .select('id, name')
    .order('name');

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex items-center gap-1 text-sm text-muted-foreground">
        <Link href="/admin/propiedades" className="hover:underline">
          {es.admin.properties.title}
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="text-foreground">{es.admin.properties.new}</span>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{es.admin.properties.form.title}</CardTitle>
        </CardHeader>
        <CardContent>
          <NewPropertyForm organizations={orgs ?? []} />
        </CardContent>
      </Card>
    </div>
  );
}
