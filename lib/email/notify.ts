import 'server-only';
import { render } from '@react-email/render';
import { createAdminClient } from '@/lib/supabase/admin';
import { sendEmail } from './send';
import { TicketCreatedEmail } from './templates/ticket-created';
import { TicketStatusChangedEmail } from './templates/ticket-status-changed';
import { TicketCommentAddedEmail } from './templates/ticket-comment-added';
import { InspectionLoggedEmail } from './templates/inspection-logged';
import { formatDate } from '@/lib/format';
import { es } from '@/lib/i18n/es';
import { asciiSafe } from '@/lib/text';
import type { Role, TicketPriority, TicketStatus } from '@/lib/types/database';

function appUrl(): string {
  return process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, '') ?? 'http://localhost:3000';
}

async function getUserEmail(userId: string): Promise<string | null> {
  const admin = createAdminClient();
  const { data, error } = await admin.auth.admin.getUserById(userId);
  if (error || !data?.user?.email) return null;
  return data.user.email;
}

async function getEmailsForProfileIds(ids: string[]): Promise<string[]> {
  const unique = Array.from(new Set(ids));
  const results = await Promise.allSettled(unique.map((id) => getUserEmail(id)));
  return results
    .map((r) => (r.status === 'fulfilled' ? r.value : null))
    .filter((e): e is string => !!e);
}

async function getStaffProfileIds(): Promise<string[]> {
  const admin = createAdminClient();
  const { data } = await admin.from('profiles').select('id').eq('role', 'staff');
  return ((data ?? []) as { id: string }[]).map((p) => p.id);
}

async function getClientProfileIdsForOrg(organizationId: string): Promise<string[]> {
  const admin = createAdminClient();
  const { data } = await admin
    .from('profiles')
    .select('id, role')
    .eq('organization_id', organizationId);
  return ((data ?? []) as { id: string; role: Role }[])
    .filter((p) => p.role === 'client_admin' || p.role === 'client_viewer')
    .map((p) => p.id);
}

async function sendToMany(
  recipients: string[],
  subject: string,
  html: string,
  text: string,
): Promise<void> {
  if (recipients.length === 0) {
    console.warn('[email] no recipients resolved for', subject);
    return;
  }
  await Promise.allSettled(
    recipients.map((to) => sendEmail({ to, subject, html, text })),
  );
}

export async function notifyTicketCreated(ticketId: string): Promise<void> {
  const admin = createAdminClient();
  const { data: ticket } = await admin
    .from('tickets')
    .select(
      'id, title, description, priority, organization_id, property_id, roof_zone_id, created_by',
    )
    .eq('id', ticketId)
    .maybeSingle();
  if (!ticket) return;
  const t = ticket as {
    id: string;
    title: string;
    description: string;
    priority: TicketPriority;
    organization_id: string;
    property_id: string;
    roof_zone_id: string | null;
    created_by: string;
  };

  const [orgRes, propRes, zoneRes, creatorRes, staffIds] = await Promise.all([
    admin.from('organizations').select('name').eq('id', t.organization_id).maybeSingle(),
    admin.from('properties').select('name').eq('id', t.property_id).maybeSingle(),
    t.roof_zone_id
      ? admin.from('roof_zones').select('name').eq('id', t.roof_zone_id).maybeSingle()
      : Promise.resolve({ data: null }),
    admin.from('profiles').select('full_name').eq('id', t.created_by).maybeSingle(),
    getStaffProfileIds(),
  ]);

  const recipients = await getEmailsForProfileIds(staffIds);
  if (recipients.length === 0) return;

  const orgName = (orgRes.data as { name: string } | null)?.name ?? '-';
  const propertyName = (propRes.data as { name: string } | null)?.name ?? '-';
  const roofZoneName = (zoneRes.data as { name: string } | null)?.name ?? null;
  const createdByName = (creatorRes.data as { full_name: string } | null)?.full_name ?? '-';

  const template = TicketCreatedEmail({
    ticketTitle: t.title,
    orgName,
    propertyName,
    roofZoneName,
    priority: t.priority,
    description: t.description,
    createdByName,
    viewUrl: `${appUrl()}/admin/tickets/${t.id}`,
  });
  const [html, text] = await Promise.all([
    render(template),
    render(template, { plainText: true }),
  ]);

  const subject = asciiSafe(`Nuevo ticket: ${t.title} - ${orgName}`);
  await sendToMany(recipients, subject, html, text);
}

export async function notifyTicketStatusChanged(
  ticketId: string,
  oldStatus: TicketStatus,
  newStatus: TicketStatus,
  changedByProfileId: string,
): Promise<void> {
  if (oldStatus === newStatus) return;
  const admin = createAdminClient();
  const { data: ticket } = await admin
    .from('tickets')
    .select('id, title, created_by')
    .eq('id', ticketId)
    .maybeSingle();
  if (!ticket) return;
  const t = ticket as { id: string; title: string; created_by: string };

  const [creatorEmail, changerRes] = await Promise.all([
    getUserEmail(t.created_by),
    admin.from('profiles').select('full_name').eq('id', changedByProfileId).maybeSingle(),
  ]);
  if (!creatorEmail) return;

  const changedByName = (changerRes.data as { full_name: string } | null)?.full_name ?? 'Selladores Cobian';

  const template = TicketStatusChangedEmail({
    ticketTitle: t.title,
    oldStatus,
    newStatus,
    changedByName,
    viewUrl: `${appUrl()}/tickets/${t.id}`,
  });
  const [html, text] = await Promise.all([
    render(template),
    render(template, { plainText: true }),
  ]);

  const subject = asciiSafe(`Tu ticket cambió de estado: ${t.title}`);
  await sendToMany([creatorEmail], subject, html, text);
}

export async function notifyTicketCommentAdded(
  ticketId: string,
  authorProfileId: string,
  body: string,
  isInternal: boolean,
): Promise<void> {
  if (isInternal) return;

  const admin = createAdminClient();
  const { data: ticket } = await admin
    .from('tickets')
    .select('id, title, created_by, organization_id')
    .eq('id', ticketId)
    .maybeSingle();
  if (!ticket) return;
  const t = ticket as {
    id: string;
    title: string;
    created_by: string;
    organization_id: string;
  };

  const { data: author } = await admin
    .from('profiles')
    .select('id, full_name, role')
    .eq('id', authorProfileId)
    .maybeSingle();
  if (!author) return;
  const a = author as { id: string; full_name: string; role: Role };

  // Staff comment → notify the client (ticket creator).
  // Client comment → notify all staff.
  let recipients: string[] = [];
  let viewPath: string;
  let adminBadge = false;
  if (a.role === 'staff') {
    const creatorEmail = await getUserEmail(t.created_by);
    recipients = creatorEmail ? [creatorEmail] : [];
    viewPath = `/tickets/${t.id}`;
  } else {
    const staffIds = await getStaffProfileIds();
    recipients = await getEmailsForProfileIds(staffIds);
    viewPath = `/admin/tickets/${t.id}`;
    adminBadge = true;
  }
  if (recipients.length === 0) return;

  const commenterRoleLabel = es.roles[a.role];

  const template = TicketCommentAddedEmail({
    ticketTitle: t.title,
    commenterName: a.full_name,
    commenterRoleLabel,
    body,
    viewUrl: `${appUrl()}${viewPath}`,
    adminBadge,
  });
  const [html, text] = await Promise.all([
    render(template),
    render(template, { plainText: true }),
  ]);

  const subject = asciiSafe(`Nuevo comentario en: ${t.title}`);
  await sendToMany(recipients, subject, html, text);
}

export async function notifyInspectionLogged(inspectionId: string): Promise<void> {
  const admin = createAdminClient();
  const { data: inspection } = await admin
    .from('inspections')
    .select('id, roof_zone_id, inspection_date, inspector_name, summary')
    .eq('id', inspectionId)
    .maybeSingle();
  if (!inspection) return;
  const ins = inspection as {
    id: string;
    roof_zone_id: string;
    inspection_date: string;
    inspector_name: string;
    summary: string;
  };

  const { data: zone } = await admin
    .from('roof_zones')
    .select('id, name, property_id')
    .eq('id', ins.roof_zone_id)
    .maybeSingle();
  if (!zone) return;
  const z = zone as { id: string; name: string; property_id: string };

  const { data: property } = await admin
    .from('properties')
    .select('id, name, organization_id')
    .eq('id', z.property_id)
    .maybeSingle();
  if (!property) return;
  const p = property as { id: string; name: string; organization_id: string };

  const clientIds = await getClientProfileIdsForOrg(p.organization_id);
  const recipients = await getEmailsForProfileIds(clientIds);
  if (recipients.length === 0) return;

  const template = InspectionLoggedEmail({
    propertyName: p.name,
    roofZoneName: z.name,
    inspectionDate: formatDate(ins.inspection_date),
    inspectorName: ins.inspector_name,
    summary: ins.summary,
    viewUrl: `${appUrl()}/propiedades/${p.id}/techos/${z.id}`,
  });
  const [html, text] = await Promise.all([
    render(template),
    render(template, { plainText: true }),
  ]);

  const subject = asciiSafe(`Nueva inspección en ${p.name}`);
  await sendToMany(recipients, subject, html, text);
}
