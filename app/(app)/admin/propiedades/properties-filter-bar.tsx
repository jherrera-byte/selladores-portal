'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { es } from '@/lib/i18n/es';

const ALL = '__all__';

export function PropertiesFilterBar({
  organizations,
  initialOrg,
}: {
  organizations: { id: string; name: string }[];
  initialOrg?: string;
}) {
  const router = useRouter();
  const search = useSearchParams();

  function setOrg(value: string) {
    const params = new URLSearchParams(search.toString());
    if (value === ALL) params.delete('org');
    else params.set('org', value);
    router.push(`/admin/propiedades?${params.toString()}`);
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <div className="w-72">
        <Select value={initialOrg ?? ALL} onValueChange={setOrg}>
          <SelectTrigger>
            <SelectValue placeholder={es.admin.common.filterByOrg} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>{es.admin.common.allOrgs}</SelectItem>
            {organizations.map((o) => (
              <SelectItem key={o.id} value={o.id}>
                {o.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      {initialOrg && (
        <Button variant="ghost" size="sm" onClick={() => router.push('/admin/propiedades')}>
          Limpiar filtros
        </Button>
      )}
    </div>
  );
}
