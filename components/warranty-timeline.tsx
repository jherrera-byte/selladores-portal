import { cn } from '@/lib/utils';
import { formatDate, getWarrantyStatus, warrantyProgressPct } from '@/lib/format';
import { es } from '@/lib/i18n/es';

export function WarrantyTimeline({
  installDate,
  expiryDate,
  warrantyYears,
}: {
  installDate: string;
  expiryDate: string;
  warrantyYears: number | null;
}) {
  const status = getWarrantyStatus(expiryDate);
  // Clamp progress so the "today" marker sits on the bar even after expiry.
  const progress = Math.min(100, Math.max(0, warrantyProgressPct(installDate, expiryDate)));

  const barColor =
    status === 'vencida' ? 'bg-danger' : status === 'por_vencer' ? 'bg-warning' : 'bg-success';

  const dotColor =
    status === 'vencida' ? 'bg-danger' : status === 'por_vencer' ? 'bg-warning' : 'bg-success';

  return (
    <div className="space-y-4">
      <div className="flex items-baseline justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-wide text-muted-foreground">
            {es.roofZones.installDate}
          </p>
          <p className="mt-0.5 text-sm font-medium">{formatDate(installDate)}</p>
        </div>
        <div className="text-right">
          <p className="text-xs uppercase tracking-wide text-muted-foreground">
            {es.roofZones.expiry}
          </p>
          <p className="mt-0.5 text-sm font-medium">{formatDate(expiryDate)}</p>
        </div>
      </div>

      <div className="relative h-3 w-full rounded-full bg-muted">
        <div
          className={cn('h-full rounded-full transition-all', barColor)}
          style={{ width: `${progress}%` }}
        />
        {/* "Today" marker — only render when within the original warranty window. */}
        {status !== 'vencida' && (
          <div
            className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2"
            style={{ left: `${progress}%` }}
          >
            <div
              className={cn(
                'h-5 w-5 rounded-full border-[3px] border-background shadow-sm',
                dotColor,
                status === 'por_vencer' && 'animate-brand-pulse',
              )}
              aria-label="Hoy"
            />
          </div>
        )}
      </div>

      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span>Instalación</span>
        {warrantyYears !== null && (
          <span>
            {warrantyYears} {es.roofZones.warrantyYears} de cobertura
          </span>
        )}
        <span>Vencimiento</span>
      </div>
    </div>
  );
}
