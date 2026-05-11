import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ChevronRight } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PhotoGallery } from '@/components/photo-gallery';
import { TicketStatusBadge, TicketPriorityBadge } from '@/components/ticket-badges';
import {
  TicketCommentThread,
  type ThreadComment,
} from '@/components/ticket-comment-thread';
import { requireProfile } from '@/lib/auth';
import { es } from '@/lib/i18n/es';
import { formatDate } from '@/lib/format';
import { NewCommentForm } from './new-comment-form';

export default async function TicketDetailPage({ params }: { params: { id: string } }) {
  const { profile, supabase } = await requireProfile();

  const { data: ticket } = await supabase
    .from('tickets')
    .select(
      'id, title, description, priority, status, created_at, closed_at, resolution_notes, created_by, organization_id, property_id, roof_zone_id, properties!inner(id, name), roof_zones(id, name), ticket_photos(id, photo_url)',
    )
    .eq('id', params.id)
    .eq('organization_id', profile.organization_id)
    .maybeSingle();
  if (!ticket) notFound();

  const t = ticket as any;

  const { data: creator } = await supabase
    .from('profiles')
    .select('full_name')
    .eq('id', t.created_by)
    .maybeSingle();

  // RLS already hides is_internal=true rows from clients; the explicit filter
  // is defense-in-depth in case policy changes later.
  const { data: rawComments } = await supabase
    .from('ticket_comments')
    .select(
      'id, body, is_internal, created_at, author:profiles!inner(full_name, role, organization_id, organizations(name))',
    )
    .eq('ticket_id', t.id)
    .eq('is_internal', false)
    .order('created_at', { ascending: true });

  const comments: ThreadComment[] = (rawComments ?? []).map((c: any) => ({
    id: c.id,
    body: c.body,
    is_internal: c.is_internal,
    created_at: c.created_at,
    author_name: c.author?.full_name ?? '—',
    author_role: c.author?.role,
    author_org_name: c.author?.organizations?.name ?? null,
  }));

  const photos = (t.ticket_photos ?? []).map((p: any) => ({ src: p.photo_url, caption: null }));

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex items-center gap-1 text-sm text-muted-foreground">
        <Link href="/tickets" className="hover:underline">
          {es.nav.tickets}
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="line-clamp-1 text-foreground">{t.title}</span>
      </div>

      <div className="flex flex-wrap items-start justify-between gap-3">
        <h1 className="text-2xl font-semibold tracking-tight">{t.title}</h1>
        <div className="flex items-center gap-2">
          <TicketPriorityBadge priority={t.priority} />
          <TicketStatusBadge status={t.status} />
        </div>
      </div>

      <Card>
        <CardContent className="grid gap-3 p-6 text-sm sm:grid-cols-2">
          <Row label={es.tickets.detail.createdAt} value={formatDate(t.created_at)} />
          <Row label={es.tickets.detail.createdBy} value={creator?.full_name ?? '—'} />
          <Row
            label={es.properties.title}
            value={
              <Link href={`/propiedades/${t.properties.id}`} className="text-brand hover:underline">
                {t.properties.name}
              </Link>
            }
          />
          <Row
            label={es.tickets.detail.associatedZone}
            value={
              t.roof_zones ? (
                <Link
                  href={`/propiedades/${t.properties.id}/techos/${t.roof_zones.id}`}
                  className="text-brand hover:underline"
                >
                  {t.roof_zones.name}
                </Link>
              ) : (
                es.tickets.detail.noZone
              )
            }
          />
          {t.closed_at && (
            <Row label={es.tickets.detail.closedAt} value={formatDate(t.closed_at)} />
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">{es.tickets.detail.description}</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="whitespace-pre-wrap text-sm">{t.description}</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">{es.tickets.detail.photos}</CardTitle>
        </CardHeader>
        <CardContent>
          {photos.length === 0 ? (
            <p className="text-sm text-muted-foreground">{es.tickets.detail.noPhotos}</p>
          ) : (
            <PhotoGallery photos={photos} />
          )}
        </CardContent>
      </Card>

      {t.resolution_notes && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">{es.tickets.detail.resolution}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="whitespace-pre-wrap text-sm">{t.resolution_notes}</p>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-base">{es.tickets.comments.title}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <TicketCommentThread comments={comments} variant="client" />
          <NewCommentForm ticketId={t.id} />
        </CardContent>
      </Card>
    </div>
  );
}

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div>
      <p className="text-xs uppercase tracking-wide text-muted-foreground">{label}</p>
      <p className="mt-0.5 font-medium">{value}</p>
    </div>
  );
}
