import { getManufacturerStyle } from '@/lib/brand-colors';

export function ManufacturerBadge({
  manufacturer,
  className,
}: {
  manufacturer: string | null | undefined;
  className?: string;
}) {
  if (!manufacturer) return null;
  const { bg, text } = getManufacturerStyle(manufacturer);
  return (
    <span
      className={
        'inline-flex items-center rounded-md px-2 py-0.5 text-xs font-semibold uppercase tracking-wide ' +
        (className ?? '')
      }
      style={{ backgroundColor: bg, color: text }}
    >
      {manufacturer}
    </span>
  );
}
