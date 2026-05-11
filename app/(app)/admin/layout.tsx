import { requireStaff } from '@/lib/auth';

// Defense-in-depth — middleware also gates /admin/* on role.
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireStaff();
  return <>{children}</>;
}
