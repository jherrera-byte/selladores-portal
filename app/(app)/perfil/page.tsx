import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { requireProfile } from '@/lib/auth';
import { es } from '@/lib/i18n/es';
import { PasswordForm } from './password-form';

export default async function PerfilPage() {
  const { profile, organization, email } = await requireProfile();

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">{es.profile.title}</h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{es.profile.info}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          <Row label={es.profile.name} value={profile.full_name} />
          <Row label={es.profile.email} value={email} />
          <Row
            label={es.profile.organization}
            value={organization?.name ?? es.tickets.comments.staffLabel}
          />
          <Row
            label={es.profile.role}
            value={
              <Badge
                variant={
                  profile.role === 'staff'
                    ? 'warning'
                    : profile.role === 'client_admin'
                      ? 'info'
                      : 'muted'
                }
              >
                {es.roles[profile.role]}
              </Badge>
            }
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{es.profile.changePassword}</CardTitle>
        </CardHeader>
        <CardContent>
          <PasswordForm />
        </CardContent>
      </Card>
    </div>
  );
}

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b pb-2 last:border-0 last:pb-0">
      <span className="text-muted-foreground">{label}</span>
      <span className="text-right font-medium">{value}</span>
    </div>
  );
}
