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

export type InspectionLoggedEmailProps = {
  propertyName: string;
  roofZoneName: string;
  inspectionDate: string;
  inspectorName: string;
  summary: string;
  viewUrl: string;
};

export function InspectionLoggedEmail(props: InspectionLoggedEmailProps) {
  const preview = `Nueva inspección en ${props.propertyName} — ${props.roofZoneName}`;
  return (
    <EmailShell preview={preview}>
      <EmailMuted>{es.inspections.title}</EmailMuted>
      <EmailHeading>Nueva inspección registrada</EmailHeading>
      <EmailText>
        Se registró una nueva inspección en una de tus propiedades. A continuación los detalles.
      </EmailText>

      <EmailDivider />

      <DetailRow label={es.properties.title} value={props.propertyName} />
      <DetailRow label={es.tickets.detail.associatedZone} value={props.roofZoneName} />
      <DetailRow label={es.admin.inspections.form.date} value={props.inspectionDate} />
      <DetailRow label={es.admin.inspections.form.inspector} value={props.inspectorName} />

      <EmailDivider />

      <EmailMuted>{es.inspections.summary}</EmailMuted>
      <EmailText>{truncate(props.summary, 400)}</EmailText>

      <CtaButton href={props.viewUrl} label="Ver inspección" />
    </EmailShell>
  );
}

export default InspectionLoggedEmail;
