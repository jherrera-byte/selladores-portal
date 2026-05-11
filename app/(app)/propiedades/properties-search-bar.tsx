'use client';

import { useEffect, useState, useTransition } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { es } from '@/lib/i18n/es';

export function PropertiesSearchBar({ initialQuery }: { initialQuery: string }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [value, setValue] = useState(initialQuery);
  const [, startTransition] = useTransition();

  // Debounced URL update — keeps the input snappy and the URL shareable.
  useEffect(() => {
    const handle = setTimeout(() => {
      const params = new URLSearchParams(searchParams.toString());
      if (value.trim()) params.set('q', value.trim());
      else params.delete('q');
      const qs = params.toString();
      startTransition(() => router.replace(qs ? `?${qs}` : '?', { scroll: false }));
    }, 200);
    return () => clearTimeout(handle);
  }, [value, router, searchParams]);

  return (
    <div className="relative max-w-md">
      <Search
        className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
        aria-hidden
      />
      <Input
        type="search"
        placeholder={`${es.common.search} propiedades, ciudad, marca…`}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        className="h-10 pl-9"
        aria-label={es.common.search}
      />
    </div>
  );
}
