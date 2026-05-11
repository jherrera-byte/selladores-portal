import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { requireProfile } from '@/lib/auth';
import { es } from '@/lib/i18n/es';
import { NewTicketForm } from './new-ticket-form';

export default async function NewTicketPage() {
  const { profile, supabase } = await requireProfile();

  const { data: properties } = await supabase
    .from('properties')
    .select('id, name, roof_zones(id, name)')
    .eq('organization_id', profile.organization_id)
    .order('name');

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex items-center gap-1 text-sm text-muted-foreground">
        <Link href="/tickets" className="hover:underline">
          {es.nav.tickets}
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="text-foreground">{es.tickets.new}</span>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{es.tickets.form.title}</CardTitle>
        </CardHeader>
        <CardContent>
          <NewTicketForm
            properties={(properties ?? []).map((p: any) => ({
              id: p.id,
              name: p.name,
              roof_zones: (p.roof_zones ?? []) as { id: string; name: string }[],
            }))}
          />
        </CardContent>
      </Card>
    </div>
  );
}
