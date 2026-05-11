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

type Initial = {
  organization_id: string;
  name: string;
  brand: string | null;
  address: string;
  city: string;
  country: string;
  photo_url: string | null;
};

export function EditPropertyForm({
  propertyId,
  organizations,
  initial,
}: {
  propertyId: string;
  organizations: { id: string; name: string }[];
  initial: Initial;
}) {
  const router = useRouter();
  const [orgId, setOrgId] = useState(initial.organization_id);
  const [name, setName] = useState(initial.name);
  const [brand, setBrand] = useState(initial.brand ?? '');
  const [address, setAddress] = useState(initial.address);
  const [city, setCity] = useState(initial.city);
  const [country, setCountry] = useState(initial.country);
  const [photoUrl, setPhotoUrl] = useState(initial.photo_url);
  const [photo, setPhoto] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const supabase = createClient();

    let nextPhotoUrl = photoUrl;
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
      nextPhotoUrl = pub.publicUrl;
    }

    const { error: updErr } = await supabase
      .from('properties')
      .update({
        organization_id: orgId,
        name: name.trim(),
        brand: brand.trim() || null,
        address: address.trim(),
        city: city.trim(),
        country: country.trim(),
        photo_url: nextPhotoUrl,
      })
      .eq('id', propertyId);
    if (updErr) {
      setError(updErr.message);
      setLoading(false);
      return;
    }

    setPhotoUrl(nextPhotoUrl);
    setPhoto(null);
    setLoading(false);
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="org">{es.admin.properties.form.organization}</Label>
        <Select value={orgId} onValueChange={setOrgId}>
          <SelectTrigger id="org">
            <SelectValue />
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
        <Input id="name" value={name} onChange={(e) => setName(e.target.value)} required />
      </div>

      <div className="space-y-2">
        <Label htmlFor="brand">{es.admin.properties.form.brand}</Label>
        <Input id="brand" value={brand} onChange={(e) => setBrand(e.target.value)} />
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
        {photoUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={photoUrl} alt="property" className="h-24 rounded border object-cover" />
        )}
        <Input
          id="photo"
          type="file"
          accept="image/*"
          onChange={(e) => setPhoto(e.target.files?.[0] ?? null)}
        />
      </div>

      {error && <p className="text-sm text-destructive">{error}</p>}

      <Button type="submit" disabled={loading}>
        {loading ? es.common.saving : es.admin.properties.form.save}
      </Button>
    </form>
  );
}
