'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { createClient } from '@/lib/supabase/client';
import { es } from '@/lib/i18n/es';

export function NewZoneForm({ propertyId }: { propertyId: string }) {
  const router = useRouter();
  const [name, setName] = useState('');
  const [areaSqm, setAreaSqm] = useState('');
  const [manufacturer, setManufacturer] = useState('');
  const [product, setProduct] = useState('');
  const [category, setCategory] = useState('');
  const [installDate, setInstallDate] = useState('');
  const [warrantyYears, setWarrantyYears] = useState('10');
  const [installer, setInstaller] = useState('Selladores Cobian');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const area = Number(areaSqm);
    const years = Number(warrantyYears);
    if (!name.trim() || !manufacturer.trim() || !product.trim() || !category.trim() || !installDate || !installer.trim()) {
      setError(es.common.required);
      return;
    }
    if (!Number.isFinite(area) || area <= 0) {
      setError('Área inválida.');
      return;
    }
    if (!Number.isInteger(years) || years <= 0) {
      setError('Años de garantía inválidos.');
      return;
    }

    setLoading(true);
    const supabase = createClient();
    const { error: insertError } = await supabase.from('roof_zones').insert({
      property_id: propertyId,
      name: name.trim(),
      area_sqm: area,
      system_manufacturer: manufacturer.trim(),
      system_product: product.trim(),
      system_category: category.trim(),
      install_date: installDate,
      warranty_years: years,
      installer: installer.trim(),
      notes: notes.trim() || null,
    });

    if (insertError) {
      setError(insertError.message);
      setLoading(false);
      return;
    }

    router.push(`/admin/propiedades/${propertyId}/editar`);
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="name">{es.admin.zones.form.name}</Label>
        <Input
          id="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder={es.admin.zones.form.namePlaceholder}
          required
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-2">
          <Label htmlFor="area">{es.admin.zones.form.areaSqm}</Label>
          <Input
            id="area"
            type="number"
            min={0}
            step="0.01"
            value={areaSqm}
            onChange={(e) => setAreaSqm(e.target.value)}
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="warranty">{es.admin.zones.form.warrantyYears}</Label>
          <Input
            id="warranty"
            type="number"
            min={1}
            step={1}
            value={warrantyYears}
            onChange={(e) => setWarrantyYears(e.target.value)}
            required
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="manufacturer">{es.admin.zones.form.manufacturer}</Label>
        <Input id="manufacturer" value={manufacturer} onChange={(e) => setManufacturer(e.target.value)} required />
      </div>

      <div className="space-y-2">
        <Label htmlFor="product">{es.admin.zones.form.product}</Label>
        <Input id="product" value={product} onChange={(e) => setProduct(e.target.value)} required />
      </div>

      <div className="space-y-2">
        <Label htmlFor="category">{es.admin.zones.form.category}</Label>
        <Input id="category" value={category} onChange={(e) => setCategory(e.target.value)} required />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-2">
          <Label htmlFor="installDate">{es.admin.zones.form.installDate}</Label>
          <Input
            id="installDate"
            type="date"
            value={installDate}
            onChange={(e) => setInstallDate(e.target.value)}
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="installer">{es.admin.zones.form.installer}</Label>
          <Input id="installer" value={installer} onChange={(e) => setInstaller(e.target.value)} required />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="notes">{es.admin.zones.form.notes}</Label>
        <Textarea id="notes" rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} />
      </div>

      {error && <p className="text-sm text-destructive">{error}</p>}

      <div className="flex gap-2">
        <Button type="submit" disabled={loading}>
          {loading ? es.common.saving : es.admin.zones.form.submit}
        </Button>
        <Button type="button" variant="outline" onClick={() => router.back()}>
          {es.common.cancel}
        </Button>
      </div>
    </form>
  );
}
