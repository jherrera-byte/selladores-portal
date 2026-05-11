import { BrandMark } from '@/components/brand-mark';

export function AuthSplitShell({
  tagline,
  children,
  footer,
}: {
  tagline: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}) {
  return (
    <main className="grid min-h-screen grid-cols-1 lg:grid-cols-[minmax(0,45fr)_minmax(0,55fr)]">
      {/* Brand panel */}
      <aside
        className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-brand to-brand-dark p-10 text-white lg:flex"
        aria-hidden="false"
      >
        {/* Subtle geometric pattern — thin angled lines evoking roof geometry. */}
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              'linear-gradient(135deg, #ffffff 1px, transparent 1px), linear-gradient(45deg, #ffffff 1px, transparent 1px)',
            backgroundSize: '56px 56px',
          }}
        />
        <div className="relative">
          {/*
            The source PNG has a white background (not transparent), so we
            present it on an intentional white "lockup" plate — a common
            premium pattern when a wordmark needs to sit on a colored hero.
          */}
          <div className="inline-flex items-center rounded-lg bg-white px-5 py-3 shadow-soft ring-1 ring-black/5">
            <BrandMark tone="dark" size="lg" priority />
          </div>
        </div>
        <div className="relative max-w-md">
          <p className="text-balance text-2xl font-medium leading-snug tracking-tight">
            {tagline}
          </p>
          <div className="mt-8 h-px w-16 bg-white/30" />
          <p className="mt-4 text-sm text-white/70">
            Servicios de impermeabilización en el Caribe · República Dominicana
          </p>
        </div>
      </aside>

      {/* Form panel */}
      <section className="flex min-h-screen items-center justify-center bg-background px-6 py-12 sm:px-10">
        <div className="w-full max-w-sm space-y-8">
          {/* Mobile brand mark — visible only when split-pane is collapsed. */}
          <div className="flex flex-col items-center gap-3 lg:hidden">
            <BrandMark tone="dark" size="lg" priority />
          </div>
          {children}
          {footer && (
            <p className="text-center text-xs text-muted-foreground">{footer}</p>
          )}
        </div>
      </section>
    </main>
  );
}
