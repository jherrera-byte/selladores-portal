import { differenceInMonths, differenceInYears, format, parseISO } from 'date-fns';

export function formatDate(value: string | Date | null | undefined): string {
  if (!value) return '—';
  const date = typeof value === 'string' ? parseISO(value) : value;
  return format(date, 'dd/MM/yyyy');
}

export function formatNumber(value: number | null | undefined, fractionDigits = 0): string {
  if (value === null || value === undefined || Number.isNaN(value)) return '—';
  return new Intl.NumberFormat('es-DO', {
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  }).format(value);
}

export function formatArea(sqm: number | null | undefined): string {
  if (sqm === null || sqm === undefined) return '—';
  return `${formatNumber(sqm)} m²`;
}

export type WarrantyStatus = 'vigente' | 'por_vencer' | 'vencida';

export function getWarrantyStatus(expiryISO: string): WarrantyStatus {
  const expiry = parseISO(expiryISO);
  const months = differenceInMonths(expiry, new Date());
  if (months < 0) return 'vencida';
  if (months <= 12) return 'por_vencer';
  return 'vigente';
}

export function yearsBetween(fromISO: string, toISO: string): number {
  return differenceInYears(parseISO(toISO), parseISO(fromISO));
}

export function warrantyProgressPct(installISO: string, expiryISO: string): number {
  const install = parseISO(installISO).getTime();
  const expiry = parseISO(expiryISO).getTime();
  const now = Date.now();
  if (now <= install) return 0;
  if (now >= expiry) return 100;
  return Math.round(((now - install) / (expiry - install)) * 100);
}
