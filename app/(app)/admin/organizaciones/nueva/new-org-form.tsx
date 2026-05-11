'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { createClient } from '@/lib/supabase/client';
import { es } from '@/lib/i18n/es';

export function NewOrgForm() {
  const router = useRouter();
  const [name, setName] = useState('');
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
    const supabase = createClient();

    let logoUrl: string | null = null;
    if (logo) {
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
      logoUrl = pub.publicUrl;
    }

    const { data: inserted, error: insertError } = await supabase
      .from('organizations')
      .insert({ name: name.trim(), logo_url: logoUrl })
      .select('id')
      .single();

    if (insertError || !inserted) {
      setError(insertError?.message ?? es.errors.generic);
      setLoading(false);
      return;
    }

    router.push(`/admin/organizaciones/${inserted.id}`);
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="name">{es.admin.organizations.form.name}</Label>
        <Input
          id="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder={es.admin.organizations.form.namePlaceholder}
          required
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="logo">{es.admin.organizations.form.logo}</Label>
        <Input
          id="logo"
          type="file"
          accept="image/*"
          onChange={(e) => setLogo(e.target.files?.[0] ?? null)}
        />
      </div>

      {error && <p className="text-sm text-destructive">{error}</p>}

      <div className="flex gap-2">
        <Button type="submit" disabled={loading}>
          {loading ? es.common.saving : es.admin.organizations.form.submit}
        </Button>
        <Button type="button" variant="outline" onClick={() => router.back()}>
          {es.common.cancel}
        </Button>
      </div>
    </form>
  );
}
