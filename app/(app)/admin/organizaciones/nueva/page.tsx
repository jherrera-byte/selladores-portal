import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { requireStaff } from '@/lib/auth';
import { es } from '@/lib/i18n/es';
import { NewOrgForm } from './new-org-form';

export default async function NewOrganizationPage() {
  await requireStaff();

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <div className="flex items-center gap-1 text-sm text-muted-foreground">
        <Link href="/admin/organizaciones" className="hover:underline">
          {es.admin.organizations.title}
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="text-foreground">{es.admin.organizations.new}</span>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{es.admin.organizations.form.title}</CardTitle>
        </CardHeader>
        <CardContent>
          <NewOrgForm />
        </CardContent>
      </Card>
    </div>
  );
}
