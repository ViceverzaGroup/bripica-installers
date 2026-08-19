import type { Metadata, Viewport } from 'next';
import { Sora, Manrope } from 'next/font/google';
import { LanguageProvider } from '@/lib/i18n';
import { SITE } from '@/lib/site';
import './globals.css';

const display = Sora({ subsets: ['latin'], weight: ['400', '600', '700', '800'], variable: '--font-display', display: 'swap' });
const body = Manrope({ subsets: ['latin'], weight: ['400', '500', '600', '700'], variable: '--font-body', display: 'swap' });

export const metadata: Metadata = {
  title: `${SITE.name} | Energía solar residencial en Orlando y Florida Central`,
  description:
    'Instaladores solares, electricistas y reformas en Orlando. Sube tu factura de la luz y calcula con IA cuánto puedes ahorrar y en cuántos años lo amortizas. Estudio gratuito.',
  keywords: ['solar Orlando', 'paneles solares Florida', 'solar installer Orlando', 'electricista Orlando', 'Central Florida solar'],
  openGraph: {
    title: `${SITE.name} | Solar residencial en Florida Central`,
    description: 'Calcula tu ahorro solar con IA en 2 minutos. Orlando, Marion County y St. Petersburg.',
    type: 'website',
    locale: 'es_US',
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: '#0A2138',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={`${display.variable} ${body.variable}`}>
      <body>
        <LanguageProvider>{children}</LanguageProvider>
      </body>
    </html>
  );
}
