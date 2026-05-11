'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { User as UserIcon } from 'lucide-react';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { BrandMark } from '@/components/brand-mark';
import { SignOutMenuItem } from '@/components/signout-menu-item';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';
import { es } from '@/lib/i18n/es';
import type { Role } from '@/lib/types/database';

function initials(name: string): string {
  return name
    .split(' ')
    .map((p) => p[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('')
    .toUpperCase();
}

const CLIENT_NAV = [
  { href: '/dashboard', label: es.nav.dashboard },
  { href: '/propiedades', label: es.nav.properties },
  { href: '/tickets', label: es.nav.tickets },
];

// Staff use the admin variants of propiedades/tickets so they can edit. No
// "Inicio" — staff land on /admin, which is their dashboard.
const STAFF_NAV = [
  { href: '/admin', label: es.admin.nav },
  { href: '/admin/organizaciones', label: es.nav.clients },
  { href: '/admin/personal', label: es.admin.personal.nav },
  { href: '/admin/propiedades', label: es.nav.properties },
  { href: '/admin/tickets', label: es.nav.tickets },
];

const ROLE_LABEL: Record<Role, string> = {
  staff: es.roles.staff,
  client_admin: es.roles.client_admin,
  client_viewer: es.roles.client_viewer,
};

export function Header({
  name,
  email,
  organizationName,
  role,
}: {
  name: string;
  email: string;
  organizationName: string | null;
  role: Role;
}) {
  const pathname = usePathname();
  const inAdmin = pathname === '/admin' || pathname.startsWith('/admin/');

  const nav = role === 'staff' ? STAFF_NAV : CLIENT_NAV;
  const orgLine = organizationName ?? es.tickets.comments.staffLabel;

  return (
    <header className="sticky top-0 z-40 border-b border-border/80 bg-white/85 backdrop-blur supports-[backdrop-filter]:bg-white/75">
      {/* Slim staff stripe — restrained, not loud. */}
      {inAdmin && <div className="h-0.5 w-full bg-warning" aria-hidden />}

      <div className="container flex h-16 items-center justify-between gap-4">
        <div className="flex items-center gap-8">
          <Link
            href={inAdmin ? '/admin' : '/dashboard'}
            className="flex items-center gap-2.5 rounded-md"
            aria-label="Selladores Cobian"
          >
            <BrandMark size="md" priority />
            {inAdmin && (
              <span className="rounded bg-warning/15 px-1.5 py-0.5 text-[10px] font-semibold tracking-wider text-amber-900">
                {es.admin.badge}
              </span>
            )}
          </Link>
          <nav className="hidden gap-1 md:flex">
            {nav.map((item) => {
              // `/admin` is exact-match: nested admin routes (e.g.
              // /admin/propiedades) have their own nav entry now.
              const active =
                item.href === '/admin'
                  ? pathname === '/admin'
                  : pathname === item.href || pathname.startsWith(`${item.href}/`);
              const isAdminLink = item.href === '/admin';
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    'rounded-md px-3 py-2 text-sm font-medium transition-colors',
                    active
                      ? 'bg-accent text-accent-foreground'
                      : 'text-muted-foreground hover:bg-accent/60 hover:text-foreground',
                    isAdminLink && active && 'bg-warning/15 text-amber-900',
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger className="flex items-center gap-2 rounded-full p-0.5 outline-none transition-colors hover:bg-accent/60 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
            <Avatar className="h-9 w-9">
              <AvatarFallback>{initials(name)}</AvatarFallback>
            </Avatar>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-64">
            <DropdownMenuLabel className="px-3 py-2.5">
              <div className="flex flex-col gap-0.5">
                <span className="text-sm font-semibold text-foreground">{name}</span>
                <span className="text-xs font-normal text-muted-foreground">{email}</span>
                <div className="mt-1.5 flex items-center gap-1.5">
                  <span className="inline-block h-1.5 w-1.5 rounded-full bg-brand" aria-hidden />
                  <span className="text-xs font-medium text-foreground">{ROLE_LABEL[role]}</span>
                </div>
                <span className="text-xs text-muted-foreground">{orgLine}</span>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link href="/perfil" className="flex w-full items-center gap-2">
                <UserIcon className="h-4 w-4" />
                {es.nav.profile}
              </Link>
            </DropdownMenuItem>
            <SignOutMenuItem />
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Mobile nav */}
      <nav className="flex gap-1 overflow-x-auto border-t border-border/60 px-3 py-2 md:hidden">
        {nav.map((item) => {
          const active =
            item.href === '/admin'
              ? pathname === '/admin'
              : pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'whitespace-nowrap rounded-md px-3 py-1.5 text-sm font-medium transition-colors',
                active
                  ? 'bg-accent text-accent-foreground'
                  : 'text-muted-foreground hover:bg-accent/60',
              )}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>
    </header>
  );
}
