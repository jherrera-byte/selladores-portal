import * as React from 'react';
import {
  CtaButton,
  DetailRow,
  EmailDivider,
  EmailHeading,
  EmailMuted,
  EmailShell,
  EmailText,
  truncate,
} from './_shared';
import { es } from '@/lib/i18n/es';
import type { TicketPriority } from '@/lib/types/database';

export type TicketCreatedEmailProps = {
  ticketTitle: string;
  orgName: string;
  propertyName: string;
  roofZoneName: string | null;
  priority: TicketPriority;
  description: string;
  createdByName: string;
  viewUrl: string;
};

export function TicketCreatedEmail(props: TicketCreatedEmailProps) {
  const preview = `Nuevo ticket de ${props.orgName}: ${props.ticketTitle}`;
  return (
    <EmailShell preview={preview} adminBadge>
      <EmailMuted>Nuevo ticket de {props.orgName}</EmailMuted>
      <EmailHeading>{props.ticketTitle}</EmailHeading>
      <EmailText>Un cliente acaba de crear un ticket en el portal.</EmailText>

      <EmailDivider />

      <DetailRow label={es.tickets.columns.property} value={props.propertyName} />
      <DetailRow
        label={es.tickets.detail.associatedZone}
        value={props.roofZoneName ?? es.tickets.detail.noZone}
      />
      <DetailRow label={es.tickets.form.priority} value={es.priorities[props.priority]} />
      <DetailRow label={es.tickets.detail.createdBy} value={props.createdByName} />

      <EmailDivider />

      <EmailMuted>{es.tickets.detail.description}</EmailMuted>
      <EmailText>{truncate(props.description, 400)}</EmailText>

      <CtaButton href={props.viewUrl} label="Ver ticket" />
    </EmailShell>
  );
}

export default TicketCreatedEmail;
