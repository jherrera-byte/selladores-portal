import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { es } from '@/lib/i18n/es';
import { formatDate } from '@/lib/format';
import type { Role } from '@/lib/types/database';

export type ThreadComment = {
  id: string;
  body: string;
  is_internal: boolean;
  created_at: string;
  author_name: string;
  author_role: Role;
  // The author's organization name. For staff (no org) this is null and we
  // render the "Selladores Cobian" label instead.
  author_org_name: string | null;
};

function initials(name: string): string {
  return name
    .split(' ')
    .map((p) => p[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('')
    .toUpperCase();
}

export function TicketCommentThread({
  comments,
  variant,
}: {
  comments: ThreadComment[];
  // Staff variant shows internal comments highlighted; client variant never
  // sees them in the first place thanks to RLS.
  variant: 'client' | 'staff';
}) {
  if (comments.length === 0) {
    return <p className="text-sm text-muted-foreground">{es.tickets.comments.empty}</p>;
  }

  return (
    <ul className="space-y-4">
      {comments.map((c) => {
        const isStaff = c.author_role === 'staff';
        const orgLabel = isStaff ? es.tickets.comments.staffLabel : c.author_org_name ?? '—';
        const showInternal = c.is_internal && variant === 'staff';

        return (
          <li key={c.id} className="flex items-start gap-3">
            {/* Avatar — brand-green "SC" disc for staff (the source logo PNG
                is wider than 1:1, so we use the monogram in tight chips),
                neutral initials for client. */}
            <div className="shrink-0">
              {isStaff ? (
                <div
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-brand text-xs font-semibold tracking-wider text-brand-foreground ring-1 ring-brand/20"
                  aria-label={es.tickets.comments.staffLabel}
                >
                  SC
                </div>
              ) : (
                <Avatar className="h-9 w-9">
                  <AvatarFallback className="bg-muted text-xs font-semibold text-muted-foreground">
                    {initials(c.author_name)}
                  </AvatarFallback>
                </Avatar>
              )}
            </div>

            <div className="min-w-0 flex-1">
              <div className="mb-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
                <span className="font-semibold text-foreground">{c.author_name}</span>
                <span
                  className={cn(
                    isStaff ? 'font-medium text-brand' : 'text-muted-foreground',
                  )}
                >
                  {orgLabel}
                </span>
                <span className="text-muted-foreground">·</span>
                <span className="text-muted-foreground">{formatDate(c.created_at)}</span>
                {showInternal && (
                  <Badge variant="warning" className="ml-1">
                    {es.tickets.comments.internalBadge}
                  </Badge>
                )}
              </div>
              <div
                className={cn(
                  'rounded-lg border px-4 py-3',
                  showInternal
                    ? 'border-warning/40 bg-warning/10'
                    : isStaff
                      ? 'border-brand/15 bg-brand-soft/60'
                      : 'border-border bg-card',
                )}
              >
                <p className="whitespace-pre-wrap text-sm leading-relaxed text-foreground">
                  {c.body}
                </p>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
