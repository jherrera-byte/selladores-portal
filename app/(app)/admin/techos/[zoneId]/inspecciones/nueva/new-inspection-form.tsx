'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { createClient } from '@/lib/supabase/client';
import { es } from '@/lib/i18n/es';
import { notifyInspectionLoggedAction } from './actions';

export function NewInspectionForm({ zoneId, propertyId }: { zoneId: string; propertyId: string }) {
  const router = useRouter();
  const [date, setDate] = useState('');
  const [inspector, setInspector] = useState('');
  const [summary, setSummary] = useState('');
  const [photos, setPhotos] = useState<FileList | null>(null);
  const [pdf, setPdf] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!date || !inspector.trim() || !summary.trim()) {
      setError(es.common.required);
      return;
    }

    setLoading(true);
    const supabase = createClient();

    let reportUrl: string | null = null;
    if (pdf) {
      const path = `${zoneId}/${crypto.randomUUID()}-${pdf.name}`;
      const { error: upErr } = await supabase.storage
        .from('inspection-reports')
        .upload(path, pdf, { cacheControl: '3600', upsert: false });
      if (upErr) {
        setError(upErr.message);
        setLoading(false);
        return;
      }
      const { data: pub } = supabase.storage.from('inspection-reports').getPublicUrl(path);
      reportUrl = pub.publicUrl;
    }

    const { data: inserted, error: insertErr } = await supabase
      .from('inspections')
      .insert({
        roof_zone_id: zoneId,
        inspection_date: date,
        inspector_name: inspector.trim(),
        summary: summary.trim(),
        report_pdf_url: reportUrl,
      })
      .select('id')
      .single();
    if (insertErr || !inserted) {
      setError(insertErr?.message ?? es.errors.generic);
      setLoading(false);
      return;
    }

    if (photos && photos.length > 0) {
      for (const file of Array.from(photos)) {
        const path = `${inserted.id}/${crypto.randomUUID()}-${file.name}`;
        const { error: upErr } = await supabase.storage
          .from('inspection-photos')
          .upload(path, file, { cacheControl: '3600', upsert: false });
        if (upErr) continue;
        const { data: pub } = supabase.storage.from('inspection-photos').getPublicUrl(path);
        await supabase.from('inspection_photos').insert({
          inspection_id: inserted.id,
          photo_url: pub.publicUrl,
          caption: null,
        });
      }
    }

    // Fire-and-forget email notification — never block the redirect.
    notifyInspectionLoggedAction(inserted.id).catch(() => {});

    router.push(`/admin/propiedades/${propertyId}/editar`);
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-2">
          <Label htmlFor="date">{es.admin.inspections.form.date}</Label>
          <Input id="date" type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="inspector">{es.admin.inspections.form.inspector}</Label>
          <Input
            id="inspector"
            value={inspector}
            onChange={(e) => setInspector(e.target.value)}
            required
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="summary">{es.admin.inspections.form.summary}</Label>
        <Textarea
          id="summary"
          rows={5}
          value={summary}
          onChange={(e) => setSummary(e.target.value)}
          placeholder={es.admin.inspections.form.summaryPlaceholder}
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="photos">{es.admin.inspections.form.photos}</Label>
        <Input
          id="photos"
          type="file"
          accept="image/*"
          multiple
          onChange={(e) => setPhotos(e.target.files)}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="pdf">{es.admin.inspections.form.report}</Label>
        <Input
          id="pdf"
          type="file"
          accept="application/pdf"
          onChange={(e) => setPdf(e.target.files?.[0] ?? null)}
        />
      </div>

      {error && <p className="text-sm text-destructive">{error}</p>}

      <div className="flex gap-2">
        <Button type="submit" disabled={loading}>
          {loading ? es.admin.inspections.form.submitting : es.admin.inspections.form.submit}
        </Button>
        <Button type="button" variant="outline" onClick={() => router.back()}>
          {es.common.cancel}
        </Button>
      </div>
    </form>
  );
}
