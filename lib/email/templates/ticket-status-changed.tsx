import * as React from 'react';
import {
  CtaButton,
  EmailHeading,
  EmailMuted,
  EmailShell,
  EmailText,
  emailTokens,
} from './_shared';
import { es } from '@/lib/i18n/es';
import type { TicketStatus } from '@/lib/types/database';

export type TicketStatusChangedEmailProps = {
  ticketTitle: string;
  oldStatus: TicketStatus;
  newStatus: TicketStatus;
  changedByName: string;
  viewUrl: string;
};

export function TicketStatusChangedEmail(props: TicketStatusChangedEmailProps) {
  const preview = `Tu ticket cambió de estado: ${props.ticketTitle}`;
  const oldLabel = es.statuses[props.oldStatus];
  const newLabel = es.statuses[props.newStatus];
  return (
    <EmailShell preview={preview}>
      <EmailMuted>Actualización de ticket</EmailMuted>
      <EmailHeading>{props.ticketTitle}</EmailHeading>
      <EmailText>
        El equipo de Selladores Cobian actualizó el estado de tu ticket.
      </EmailText>

      <table
        role="presentation"
        width="100%"
        cellPadding={0}
        cellSpacing={0}
        style={{ margin: '16px 0' }}
      >
        <tr>
          <td
            align="center"
            style={{
              border: `1px solid ${emailTokens.BORDER}`,
              borderRadius: '6px',
              padding: '14px 12px',
              backgroundColor: emailTokens.SOFT,
            }}
          >
            <span
              style={{
                fontSize: '11px',
                color: emailTokens.MUTED,
                textTransform: 'uppercase',
                letterSpacing: '0.06em',
                fontWeight: 600,
              }}
            >
              Antes
            </span>
            <br />
            <strong style={{ fontSize: '15px', color: emailTokens.TEXT }}>{oldLabel}</strong>
          </td>
          <td align="center" style={{ width: '44px', fontSize: '20px', color: emailTokens.MUTED }}>
            →
          </td>
          <td
            align="center"
            style={{
              border: `1px solid ${emailTokens.BRAND}`,
              borderRadius: '6px',
              padding: '14px 12px',
              backgroundColor: emailTokens.BRAND,
            }}
          >
            <span
              style={{
                fontSize: '11px',
                color: '#C7DCD0',
                textTransform: 'uppercase',
                letterSpacing: '0.06em',
                fontWeight: 600,
              }}
            >
              Ahora
            </span>
            <br />
            <strong style={{ fontSize: '15px', color: '#ffffff' }}>{newLabel}</strong>
          </td>
        </tr>
      </table>

      <EmailMuted>Actualizado por</EmailMuted>
      <EmailText>{props.changedByName}</EmailText>

      <CtaButton href={props.viewUrl} label="Ver ticket" />
    </EmailShell>
  );
}

export default TicketStatusChangedEmail;
