'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { createClient } from '@/lib/supabase/client';
import { es } from '@/lib/i18n/es';

export function NewPropertyForm({ organizations }: { organizations: { id: string; name: string }[] }) {
  const router = useRouter();
  const [orgId, setOrgId] = useState('');
  const [name, setName] = useState('');
  const [brand, setBrand] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [country, setCountry] = useState('República Dominicana');
  const [photo, setPhoto] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!orgId) {
      setError(es.admin.properties.form.selectOrg);
      return;
    }
    if (!name.trim() || !address.trim() || !city.trim() || !country.trim()) {
      setError(es.common.required);
      return;
    }

    setLoading(true);
    const supabase = createClient();

    let photoUrl: string | null = null;
    if (photo) {
      const path = `${crypto.randomUUID()}-${photo.name}`;
      const { error: upErr } = await supabase.storage
        .from('property-photos')
        .upload(path, photo, { cacheControl: '3600', upsert: false });
      if (upErr) {
        setError(upErr.message);
        setLoading(false);
        return;
      }
      const { data: pub } = supabase.storage.from('property-photos').getPublicUrl(path);
      photoUrl = pub.publicUrl;
    }

    const { data: inserted, error: insertError } = await supabase
      .from('properties')
      .insert({
        organization_id: orgId,
        name: name.trim(),
        brand: brand.trim() || null,
        address: address.trim(),
        city: city.trim(),
        country: country.trim(),
        photo_url: photoUrl,
      })
      .select('id')
      .single();

    if (insertError || !inserted) {
      setError(insertError?.message ?? es.errors.generic);
      setLoading(false);
      return;
    }

    router.push(`/admin/propiedades/${inserted.id}/editar`);
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="org">{es.admin.properties.form.organization}</Label>
        <Select value={orgId} onValueChange={setOrgId}>
          <SelectTrigger id="org">
            <SelectValue placeholder={es.admin.properties.form.selectOrg} />
          </SelectTrigger>
          <SelectContent>
            {organizations.map((o) => (
              <SelectItem key={o.id} value={o.id}>
                {o.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="name">{es.admin.properties.form.name}</Label>
        <Input
          id="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder={es.admin.properties.form.namePlaceholder}
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="brand">{es.admin.properties.form.brand}</Label>
        <Input
          id="brand"
          value={brand}
          onChange={(e) => setBrand(e.target.value)}
          placeholder={es.admin.properties.form.brandPlaceholder}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="address">{es.admin.properties.form.address}</Label>
        <Input id="address" value={address} onChange={(e) => setAddress(e.target.value)} required />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-2">
          <Label htmlFor="city">{es.admin.properties.form.city}</Label>
          <Input id="city" value={city} onChange={(e) => setCity(e.target.value)} required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="country">{es.admin.properties.form.country}</Label>
          <Input id="country" value={country} onChange={(e) => setCountry(e.target.value)} required />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="photo">{es.admin.properties.form.photo}</Label>
        <Input
          id="photo"
          type="file"
          accept="image/*"
          onChange={(e) => setPhoto(e.target.files?.[0] ?? null)}
        />
      </div>

      {error && <p className="text-sm text-destructive">{error}</p>}

      <div className="flex gap-2">
        <Button type="submit" disabled={loading}>
          {loading ? es.common.saving : es.admin.properties.form.submit}
        </Button>
        <Button type="button" variant="outline" onClick={() => router.back()}>
          {es.common.cancel}
        </Button>
      </div>
    </form>
  );
}
