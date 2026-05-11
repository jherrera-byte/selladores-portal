'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { createClient } from '@/lib/supabase/client';
import { es } from '@/lib/i18n/es';

type Initial = {
  name: string;
  area_sqm: number;
  system_manufacturer: string;
  system_product: string;
  system_category: string;
  install_date: string;
  warranty_years: number;
  installer: string;
  notes: string | null;
};

export function EditZoneForm({ zoneId, initial }: { zoneId: string; initial: Initial }) {
  const router = useRouter();
  const [name, setName] = useState(initial.name);
  const [areaSqm, setAreaSqm] = useState(String(initial.area_sqm));
  const [manufacturer, setManufacturer] = useState(initial.system_manufacturer);
  const [product, setProduct] = useState(initial.system_product);
  const [category, setCategory] = useState(initial.system_category);
  const [installDate, setInstallDate] = useState(initial.install_date);
  const [warrantyYears, setWarrantyYears] = useState(String(initial.warranty_years));
  const [installer, setInstaller] = useState(initial.installer);
  const [notes, setNotes] = useState(initial.notes ?? '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const supabase = createClient();
    const { error: updErr } = await supabase
      .from('roof_zones')
      .update({
        name: name.trim(),
        area_sqm: Number(areaSqm),
        system_manufacturer: manufacturer.trim(),
        system_product: product.trim(),
        system_category: category.trim(),
        install_date: installDate,
        warranty_years: Number(warrantyYears),
        installer: installer.trim(),
        notes: notes.trim() || null,
      })
      .eq('id', zoneId);
    if (updErr) {
      setError(updErr.message);
      setLoading(false);
      return;
    }
    setLoading(false);
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="name">{es.admin.zones.form.name}</Label>
        <Input id="name" value={name} onChange={(e) => setName(e.target.value)} required />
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

      <Button type="submit" disabled={loading}>
        {loading ? es.common.saving : es.admin.zones.form.save}
      </Button>
    </form>
  );
}
