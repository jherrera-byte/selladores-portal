import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { es } from '@/lib/i18n/es';
import { getWarrantyStatus, type WarrantyStatus } from '@/lib/format';

export function WarrantyBadge({
  expiryDate,
  status,
}: {
  expiryDate?: string;
  status?: WarrantyStatus;
}) {
  const s = status ?? (expiryDate ? getWarrantyStatus(expiryDate) : 'vigente');
  if (s === 'vigente') return <Badge variant="success">{es.warranty.vigente}</Badge>;
  if (s === 'por_vencer') {
    // Pulse so it draws the eye without being loud.
    return (
      <Badge variant="warning" className={cn('animate-brand-pulse')}>
        {es.warranty.porVencer}
      </Badge>
    );
  }
  return <Badge variant="danger">{es.warranty.vencida}</Badge>;
}
