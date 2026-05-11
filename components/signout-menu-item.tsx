'use client';

import { useTransition } from 'react';
import { LogOut } from 'lucide-react';
import { DropdownMenuItem } from '@/components/ui/dropdown-menu';
import { signOutAction } from '@/app/auth/signout/actions';
import { es } from '@/lib/i18n/es';

export function SignOutMenuItem() {
  const [pending, startTransition] = useTransition();
  return (
    <DropdownMenuItem
      onSelect={(e) => {
        // Stop Radix from closing the menu before the server action runs.
        e.preventDefault();
        startTransition(() => signOutAction());
      }}
      disabled={pending}
      className="cursor-pointer"
    >
      <LogOut className="mr-2 h-4 w-4" />
      {es.nav.signOut}
    </DropdownMenuItem>
  );
}
