import Link from 'next/link';
import { Building2, MapPin } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { es } from '@/lib/i18n/es';
import { formatDate } from '@/lib/format';

export type PropertyCardData = {
  id: string;
  name: string;
  brand?: string | null;
  city: string;
  country: string;
  photo_url?: string | null;
  organizationName?: string | null;
  zoneCount: number;
  totalAreaSqm?: number | null;
  lastInspectionDate?: string | null;
  openTicketCount?: number | null;
};

export function PropertyCard({
  property,
  href,
}: {
  property: PropertyCardData;
  href: string;
}) {
  return (
    <Link href={href} className="group block focus-visible:outline-none">
      <Card className="card-lift overflow-hidden bg-card focus-within:ring-2 focus-within:ring-ring">
        <div className="relative aspect-[16/10] overflow-hidden bg-gradient-to-br from-muted to-muted/60">
          {property.photo_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={property.photo_url}
              alt={property.name}
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-muted-foreground/60">
              <Building2 className="h-10 w-10" />
            </div>
          )}
          {/* Subtle gradient overlay so the brand badge stays legible. */}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
          {property.brand && (
            <div className="absolute right-3 top-3">
              <Badge className="bg-white/95 text-foreground shadow-soft hover:bg-white">
                {property.brand}
              </Badge>
            </div>
          )}
        </div>

        <div className="space-y-3 p-5">
          <div>
            <h3 className="text-base font-semibold leading-tight tracking-tight text-foreground group-hover:text-brand">
              {property.name}
            </h3>
            <div className="mt-1.5 flex items-center gap-1.5 text-sm text-muted-foreground">
              <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden />
              <span className="truncate">
                {property.city}, {property.country}
              </span>
            </div>
            {property.organizationName && (
              <p className="mt-1 truncate text-xs text-muted-foreground">
                {property.organizationName}
              </p>
            )}
          </div>

          <dl className="grid grid-cols-2 gap-x-3 gap-y-2 border-t border-border/70 pt-3 text-xs">
            <div className="space-y-0.5">
              <dt className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                {property.zoneCount === 1 ? es.properties.roofZone : es.properties.roofZones}
              </dt>
              <dd className="font-semibold text-foreground">{property.zoneCount}</dd>
            </div>
            {typeof property.totalAreaSqm === 'number' && property.totalAreaSqm > 0 && (
              <div className="space-y-0.5">
                <dt className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                  Área
                </dt>
                <dd className="font-semibold text-foreground">
                  {new Intl.NumberFormat('es-DO').format(property.totalAreaSqm)} m²
                </dd>
              </div>
            )}
            {typeof property.openTicketCount === 'number' && (
              <div className="space-y-0.5">
                <dt className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                  Tickets abiertos
                </dt>
                <dd className="font-semibold text-foreground">{property.openTicketCount}</dd>
              </div>
            )}
            <div className="space-y-0.5">
              <dt className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                {es.properties.lastInspection}
              </dt>
              <dd className="font-medium text-foreground">
                {property.lastInspectionDate
                  ? formatDate(property.lastInspectionDate)
                  : es.properties.noInspectionYet}
              </dd>
            </div>
          </dl>
        </div>
      </Card>
    </Link>
  );
}
