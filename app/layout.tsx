import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-sans',
});

export const metadata: Metadata = {
  title: {
    default: 'Portal Selladores Cobian',
    template: '%s | Portal Selladores Cobian',
  },
  description:
    'Portal de gestión de impermeabilización para clientes de Selladores Cobian.',
  openGraph: {
    title: 'Portal Selladores Cobian',
    description:
      'Portal de gestión de impermeabilización para clientes de Selladores Cobian.',
    type: 'website',
    locale: 'es_DO',
    images: [{ url: '/brand/cobian-logo.png', alt: 'Selladores Cobian' }],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={inter.variable}>
      <body className="font-sans">{children}</body>
    </html>
  );
}
