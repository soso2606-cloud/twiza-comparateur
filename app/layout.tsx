import './globals.css';
import type { Metadata } from 'next';
import { Inter, Noto_Sans_Arabic, Fraunces } from 'next/font/google';
import { LanguageProvider } from '@/lib/i18n/LanguageContext';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });
const fraunces = Fraunces({
  subsets: ['latin'],
  variable: '--font-display',
  weight: ['500', '600'],
  style: ['normal', 'italic'],
});
const notoSansArabic = Noto_Sans_Arabic({
  subsets: ['arabic'],
  variable: '--font-arabic',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Twiza Mobility — Comparateur de location de voitures au Maroc',
  description:
    'Comparez les meilleures offres de location de voitures au Maroc. Casablanca, Marrakech, Rabat, Tanger, Agadir. Véhicules de prestige sur devis.',
  keywords: [
    'location voiture Maroc',
    'louer une voiture au Maroc',
    'comparateur location voiture Maroc',
    'location voiture Tanger',
    'location voiture Rabat',
    'location voiture Casablanca',
    'location voiture Marrakech',
    'agence location voiture Maroc',
    'voiture de prestige Maroc',
    'Twiza Mobility',
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fr" dir="ltr" suppressHydrationWarning>
      <body className={`${inter.variable} ${fraunces.variable} ${notoSansArabic.variable} font-sans`}>
        <style>{`[dir="rtl"] body { font-family: var(--font-arabic), sans-serif; }`}</style>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  var stored = localStorage.getItem('twiza-locale');
                  if (stored === 'ar') {
                    document.documentElement.lang = 'ar';
                    document.documentElement.dir = 'rtl';
                  } else if (stored === 'en') {
                    document.documentElement.lang = 'en';
                    document.documentElement.dir = 'ltr';
                  } else {
                    document.documentElement.lang = 'fr';
                    document.documentElement.dir = 'ltr';
                  }
                } catch (e) {}
              })();
            `,
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              '@context': 'https://schema.org',
              '@type': 'LocalBusiness',
              name: 'Twiza Mobility',
              description:
                'Comparateur de location de voiture au Maroc : Tanger, Rabat, Casablanca, Marrakech.',
              url: 'https://twiza-mobility.vercel.app',
              areaServed: [
                'Tanger',
                'Rabat',
                'Salé',
                'Témara',
                'Casablanca',
                'Marrakech',
                'Fès',
                'Agadir',
              ],
              priceRange: 'MAD',
            }),
          }}
        />
        <LanguageProvider>{children}</LanguageProvider>
      </body>
    </html>
  );
}