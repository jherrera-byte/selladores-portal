import * as React from 'react';
import {
  Body,
  Button,
  Container,
  Head,
  Hr,
  Html,
  Img,
  Link as EmailLink,
  Preview,
  Section,
  Text,
} from '@react-email/components';

// Brand palette — must mirror `app/globals.css`. Keep in sync if the brand
// variables change. Email clients don't understand CSS variables so we inline.
const BRAND = '#1F5C3F';        // deep forest green (logo wordmark)
const BRAND_DARK = '#0F2E1F';   // headline color
const TEXT = '#0F172A';
const MUTED = '#64748B';
const SOFT = '#F1F5F2';         // soft brand tint
const BORDER = '#E2E8F0';
const BG = '#F8FAFC';
const CARD_BG = '#FFFFFF';
const WARNING = '#F59E0B';

// System font stack — renders cleanly across Gmail, Outlook, Apple Mail.
const fontStack =
  '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Oxygen, Ubuntu, "Helvetica Neue", sans-serif';

function appUrl(): string {
  return process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, '') ?? 'http://localhost:3000';
}

export function EmailShell({
  preview,
  children,
  adminBadge = false,
}: {
  preview: string;
  children: React.ReactNode;
  adminBadge?: boolean;
}) {
  const logoUrl = `${appUrl()}/brand/cobian-logo.png`;

  return (
    <Html lang="es">
      <Head />
      <Preview>{preview}</Preview>
      <Body
        style={{
          backgroundColor: BG,
          fontFamily: fontStack,
          margin: 0,
          padding: 0,
          color: TEXT,
        }}
      >
        <Container
          style={{
            maxWidth: '580px',
            margin: '0 auto',
            padding: '32px 16px',
          }}
        >
          {/* Logo header — white background so the wordmark breathes. */}
          <Section
            style={{
              backgroundColor: CARD_BG,
              padding: '24px 28px 20px',
              borderRadius: '10px 10px 0 0',
              border: `1px solid ${BORDER}`,
              borderBottom: 'none',
            }}
          >
            <table width="100%" cellPadding={0} cellSpacing={0} role="presentation">
              <tr>
                <td>
                  <Img
                    src={logoUrl}
                    alt="Selladores Cobian"
                    height="40"
                    style={{ height: '40px', width: 'auto', display: 'block' }}
                  />
                </td>
                {adminBadge && (
                  <td align="right" style={{ verticalAlign: 'middle' }}>
                    <span
                      style={{
                        backgroundColor: WARNING,
                        color: '#451A03',
                        fontSize: '10px',
                        fontWeight: 700,
                        letterSpacing: '0.15em',
                        padding: '3px 8px',
                        borderRadius: '4px',
                      }}
                    >
                      ADMIN
                    </span>
                  </td>
                )}
              </tr>
            </table>
          </Section>

          {/* Card body */}
          <Section
            style={{
              backgroundColor: CARD_BG,
              padding: '8px 28px 28px',
              border: `1px solid ${BORDER}`,
              borderTop: 'none',
              borderRadius: '0 0 10px 10px',
            }}
          >
            {children}
          </Section>

          {/* Footer */}
          <Section style={{ padding: '24px 8px 0', textAlign: 'center' }}>
            <Text
              style={{
                color: MUTED,
                fontSize: '12px',
                lineHeight: '18px',
                margin: 0,
              }}
            >
              Selladores Cobian · Santo Domingo, República Dominicana ·{' '}
              <EmailLink
                href="https://selladorescobian.com"
                style={{ color: BRAND, textDecoration: 'none' }}
              >
                selladorescobian.com
              </EmailLink>
            </Text>
            <Text
              style={{
                color: MUTED,
                fontSize: '11px',
                margin: '6px 0 0',
              }}
            >
              © {new Date().getFullYear()} Selladores Cobian
            </Text>
          </Section>
        </Container>
      </Body>
    </Html>
  );
}

export function EmailHeading({ children }: { children: React.ReactNode }) {
  return (
    <Text
      style={{
        color: BRAND_DARK,
        fontSize: '22px',
        fontWeight: 600,
        lineHeight: '30px',
        letterSpacing: '-0.01em',
        margin: '0 0 12px',
      }}
    >
      {children}
    </Text>
  );
}

export function EmailText({ children }: { children: React.ReactNode }) {
  return (
    <Text
      style={{
        color: TEXT,
        fontSize: '14px',
        lineHeight: '22px',
        margin: '0 0 12px',
      }}
    >
      {children}
    </Text>
  );
}

export function EmailMuted({ children }: { children: React.ReactNode }) {
  return (
    <Text
      style={{
        color: MUTED,
        fontSize: '12px',
        textTransform: 'uppercase',
        letterSpacing: '0.08em',
        fontWeight: 600,
        lineHeight: '18px',
        margin: '0 0 6px',
      }}
    >
      {children}
    </Text>
  );
}

export function DetailRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <table
      role="presentation"
      width="100%"
      cellPadding={0}
      cellSpacing={0}
      style={{ margin: '0 0 10px' }}
    >
      <tr>
        <td style={{ width: '40%', verticalAlign: 'top' }}>
          <Text
            style={{
              color: MUTED,
              fontSize: '11px',
              textTransform: 'uppercase',
              letterSpacing: '0.06em',
              fontWeight: 600,
              margin: 0,
              lineHeight: '20px',
            }}
          >
            {label}
          </Text>
        </td>
        <td style={{ verticalAlign: 'top' }}>
          <Text style={{ color: TEXT, fontSize: '14px', margin: 0, lineHeight: '20px' }}>
            {value}
          </Text>
        </td>
      </tr>
    </table>
  );
}

export function CtaButton({ href, label }: { href: string; label: string }) {
  return (
    <Section style={{ margin: '22px 0 4px' }}>
      <Button
        href={href}
        style={{
          backgroundColor: BRAND,
          color: '#ffffff',
          padding: '12px 22px',
          borderRadius: '6px',
          fontSize: '14px',
          fontWeight: 600,
          textDecoration: 'none',
          letterSpacing: '0.01em',
        }}
      >
        {label}
      </Button>
    </Section>
  );
}

export function EmailDivider() {
  return <Hr style={{ borderColor: BORDER, margin: '20px 0' }} />;
}

export function truncate(text: string, max = 200): string {
  const clean = text.trim();
  if (clean.length <= max) return clean;
  return clean.slice(0, max).trimEnd() + '…';
}

// Re-export tokens so individual templates can use them.
export const emailTokens = { BRAND, BRAND_DARK, TEXT, MUTED, SOFT, BORDER, BG, CARD_BG } as const;
