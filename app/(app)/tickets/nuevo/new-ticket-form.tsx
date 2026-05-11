'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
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
import type { TicketPriority } from '@/lib/types/database';
import { notifyTicketCreatedAction } from './actions';

interface PropertyOption {
  id: string;
  name: string;
  roof_zones: { id: string; name: string }[];
}

const NO_ZONE = '__none__';

export function NewTicketForm({ properties }: { properties: PropertyOption[] }) {
  const router = useRouter();
  const [propertyId, setPropertyId] = useState<string>('');
  const [zoneId, setZoneId] = useState<string>(NO_ZONE);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<TicketPriority>('media');
  const [files, setFiles] = useState<FileList | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const zones = useMemo(
    () => properties.find((p) => p.id === propertyId)?.roof_zones ?? [],
    [properties, propertyId],
  );

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!propertyId) {
      setError('Selecciona una propiedad.');
      return;
    }
    if (!title.trim() || !description.trim()) {
      setError('El título y la descripción son requeridos.');
      return;
    }

    setLoading(true);
    const supabase = createClient();
    const { data: userData } = await supabase.auth.getUser();
    const userId = userData.user?.id;
    const { data: profile } = await supabase
      .from('profiles')
      .select('organization_id')
      .eq('id', userId!)
      .single();

    if (!profile || !userId) {
      setError(es.errors.unauthorized);
      setLoading(false);
      return;
    }

    const { data: inserted, error: insertError } = await supabase
      .from('tickets')
      .insert({
        organization_id: profile.organization_id,
        property_id: propertyId,
        roof_zone_id: zoneId === NO_ZONE ? null : zoneId,
        title: title.trim(),
        description: description.trim(),
        priority,
        status: 'abierto',
        created_by: userId,
      })
      .select('id')
      .single();

    if (insertError || !inserted) {
      setError(insertError?.message ?? es.errors.generic);
      setLoading(false);
      return;
    }

    if (files && files.length > 0) {
      const toUpload = Array.from(files).slice(0, 5);
      for (const file of toUpload) {
        const path = `${inserted.id}/${crypto.randomUUID()}-${file.name}`;
        const { error: uploadError } = await supabase.storage
          .from('ticket-photos')
          .upload(path, file, { cacheControl: '3600', upsert: false });
        if (uploadError) continue;
        const { data: pub } = supabase.storage.from('ticket-photos').getPublicUrl(path);
        await supabase.from('ticket_photos').insert({
          ticket_id: inserted.id,
          photo_url: pub.publicUrl,
        });
      }
    }

    // Fire-and-forget email notification — never block the redirect.
    notifyTicketCreatedAction(inserted.id).catch(() => {});

    router.push(`/tickets/${inserted.id}`);
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="property">{es.tickets.form.property}</Label>
        <Select value={propertyId} onValueChange={(v) => { setPropertyId(v); setZoneId(NO_ZONE); }}>
          <SelectTrigger id="property">
            <SelectValue placeholder={es.tickets.form.selectProperty} />
          </SelectTrigger>
          <SelectContent>
            {properties.map((p) => (
              <SelectItem key={p.id} value={p.id}>
                {p.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="zone">{es.tickets.form.zone}</Label>
        <Select value={zoneId} onValueChange={setZoneId} disabled={!propertyId}>
          <SelectTrigger id="zone">
            <SelectValue placeholder={es.tickets.form.selectZone} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={NO_ZONE}>{es.tickets.form.selectZone}</SelectItem>
            {zones.map((z) => (
              <SelectItem key={z.id} value={z.id}>
                {z.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="title">{es.tickets.form.ticketTitle}</Label>
        <Input
          id="title"
          placeholder={es.tickets.form.ticketTitlePlaceholder}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">{es.tickets.form.description}</Label>
        <Textarea
          id="description"
          rows={5}
          placeholder={es.tickets.form.descriptionPlaceholder}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="priority">{es.tickets.form.priority}</Label>
        <Select value={priority} onValueChange={(v) => setPriority(v as TicketPriority)}>
          <SelectTrigger id="priority">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="baja">{es.priorities.baja}</SelectItem>
            <SelectItem value="media">{es.priorities.media}</SelectItem>
            <SelectItem value="alta">{es.priorities.alta}</SelectItem>
            <SelectItem value="urgente">{es.priorities.urgente}</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="photos">{es.tickets.form.photos}</Label>
        <Input
          id="photos"
          type="file"
          accept="image/*"
          multiple
          onChange={(e) => setFiles(e.target.files)}
        />
        <p className="text-xs text-muted-foreground">{es.tickets.form.photosHelp}</p>
      </div>

      {error && <p className="text-sm text-destructive">{error}</p>}

      <div className="flex gap-2">
        <Button type="submit" disabled={loading}>
          {loading ? es.tickets.form.submitting : es.tickets.form.submit}
        </Button>
        <Button type="button" variant="outline" onClick={() => router.back()}>
          {es.common.cancel}
        </Button>
      </div>
    </form>
  );
}
