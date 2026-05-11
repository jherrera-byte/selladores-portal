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
import { requireStaff } from '@/lib/auth';
import { es } from '@/lib/i18n/es';
import { formatDate } from '@/lib/format';
import { TicketAdminActions } from './ticket-admin-actions';
import { NewCommentForm } from './new-comment-form';

export default async function AdminTicketDetailPage({ params }: { params: { id: string } }) {
  const { supabase } = await requireStaff();

  const { data: ticket } = await supabase
    .from('tickets')
    .select(
      'id, title, description, priority, status, created_at, closed_at, resolution_notes, created_by, organization_id, property_id, roof_zone_id, assigned_to, organizations!inner(id, name), properties!inner(id, name), roof_zones(id, name), ticket_photos(id, photo_url)',
    )
    .eq('id', params.id)
    .maybeSingle();
  if (!ticket) notFound();
  const t = ticket as any;

  const [creatorRes, staffRes, commentsRes] = await Promise.all([
    supabase.from('profiles').select('full_name').eq('id', t.created_by).maybeSingle(),
    supabase
      .from('profiles')
      .select('id, full_name')
      .eq('role', 'staff')
      .order('full_name'),
    supabase
      .from('ticket_comments')
      .select(
        'id, body, is_internal, created_at, author:profiles!inner(full_name, role, organization_id, organizations(name))',
      )
      .eq('ticket_id', t.id)
      .order('created_at', { ascending: true }),
  ]);

  const comments: ThreadComment[] = (commentsRes.data ?? []).map((c: any) => ({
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
        <Link href="/admin/tickets" className="hover:underline">
          {es.admin.tickets.title}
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
          <Row label={es.tickets.detail.createdBy} value={creatorRes.data?.full_name ?? '—'} />
          <Row label={es.admin.tickets.columns.client} value={t.organizations.name} />
          <Row label={es.properties.title} value={t.properties.name} />
          <Row
            label={es.tickets.detail.associatedZone}
            value={t.roof_zones?.name ?? es.tickets.detail.noZone}
          />
          {t.closed_at && <Row label={es.tickets.detail.closedAt} value={formatDate(t.closed_at)} />}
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

      <Card>
        <CardHeader>
          <CardTitle className="text-base">{es.admin.tickets.actions.title}</CardTitle>
        </CardHeader>
        <CardContent>
          <TicketAdminActions
            ticketId={t.id}
            initial={{
              status: t.status,
              assigned_to: t.assigned_to,
              resolution_notes: t.resolution_notes,
            }}
            staffOptions={staffRes.data ?? []}
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">{es.tickets.comments.title}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <TicketCommentThread comments={comments} variant="staff" />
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
