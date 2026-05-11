import * as React from 'react';
import {
  CtaButton,
  EmailDivider,
  EmailHeading,
  EmailMuted,
  EmailShell,
  EmailText,
  emailTokens,
  truncate,
} from './_shared';

export type TicketCommentAddedEmailProps = {
  ticketTitle: string;
  commenterName: string;
  commenterRoleLabel: string;
  body: string;
  viewUrl: string;
  adminBadge?: boolean;
};

export function TicketCommentAddedEmail(props: TicketCommentAddedEmailProps) {
  const preview = `Nuevo comentario de ${props.commenterName}: ${truncate(props.body, 80)}`;
  return (
    <EmailShell preview={preview} adminBadge={props.adminBadge}>
      <EmailMuted>Nuevo comentario en el ticket</EmailMuted>
      <EmailHeading>{props.ticketTitle}</EmailHeading>
      <EmailText>
        <strong>{props.commenterName}</strong> ({props.commenterRoleLabel}) agregó un comentario.
      </EmailText>

      <EmailDivider />

      <table role="presentation" width="100%" cellPadding={0} cellSpacing={0}>
        <tr>
          <td
            style={{
              backgroundColor: emailTokens.SOFT,
              border: `1px solid ${emailTokens.BORDER}`,
              borderLeft: `3px solid ${emailTokens.BRAND}`,
              borderRadius: '6px',
              padding: '14px 16px',
            }}
          >
            <span
              style={{
                color: emailTokens.TEXT,
                fontSize: '14px',
                lineHeight: '22px',
                whiteSpace: 'pre-wrap',
              }}
            >
              {truncate(props.body, 200)}
            </span>
          </td>
        </tr>
      </table>

      <CtaButton href={props.viewUrl} label="Ver ticket" />
    </EmailShell>
  );
}

export default TicketCommentAddedEmail;
