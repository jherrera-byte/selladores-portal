'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { createClient } from '@/lib/supabase/client';
import { es } from '@/lib/i18n/es';
import { updateOrganization } from './actions';

export function OrgEditForm({
  orgId,
  initialName,
  initialLogoUrl,
}: {
  orgId: string;
  initialName: string;
  initialLogoUrl: string | null;
}) {
  const router = useRouter();
  const [name, setName] = useState(initialName);
  const [logoUrl, setLogoUrl] = useState<string | null>(initialLogoUrl);
  const [logo, setLogo] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!name.trim()) {
      setError(es.common.required);
      return;
    }

    setLoading(true);
    let nextLogoUrl = logoUrl;
    if (logo) {
      const supabase = createClient();
      const path = `${crypto.randomUUID()}-${logo.name}`;
      const { error: upErr } = await supabase.storage
        .from('property-photos')
        .upload(path, logo, { cacheControl: '3600', upsert: false });
      if (upErr) {
        setError(upErr.message);
        setLoading(false);
        return;
      }
      const { data: pub } = supabase.storage.from('property-photos').getPublicUrl(path);
      nextLogoUrl = pub.publicUrl;
    }

    try {
      await updateOrganization(orgId, name.trim(), nextLogoUrl);
      setLogoUrl(nextLogoUrl);
      setLogo(null);
      router.refresh();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="name">{es.admin.organizations.form.name}</Label>
        <Input id="name" value={name} onChange={(e) => setName(e.target.value)} required />
      </div>
      <div className="space-y-2">
        <Label htmlFor="logo">{es.admin.organizations.form.logo}</Label>
        {logoUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={logoUrl} alt="logo" className="h-12 rounded border bg-white p-1 object-contain" />
        )}
        <Input
          id="logo"
          type="file"
          accept="image/*"
          onChange={(e) => setLogo(e.target.files?.[0] ?? null)}
        />
      </div>

      {error && <p className="text-sm text-destructive">{error}</p>}

      <Button type="submit" disabled={loading}>
        {loading ? es.common.saving : es.admin.organizations.form.save}
      </Button>
    </form>
  );
}
