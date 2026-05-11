import { Header } from '@/components/header';
import { requireProfile } from '@/lib/auth';

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const { profile, organization, email } = await requireProfile();

  return (
    <div className="min-h-screen bg-slate-50">
      <Header
        name={profile.full_name}
        email={email}
        organizationName={organization?.name ?? null}
        role={profile.role}
      />
      <main className="container py-8">{children}</main>
    </div>
  );
}
