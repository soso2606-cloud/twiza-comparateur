'use client';

import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { Star, MapPin, CalendarDays, Search, ShieldCheck, BadgePercent, Headset, Car, Menu, Phone, Globe } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { vehicles, cities, type Vehicle } from '@/lib/vehicles';
import { translations, localeLabels, localeDir, type Locale } from '@/lib/i18n';

type I18nContextValue = {
  locale: Locale;
  setLocale: (l: Locale) => void;
  t: (typeof translations)['fr'];
};

const I18nContext = createContext<I18nContextValue | null>(null);

function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useI18n must be used within I18nProvider');
  return ctx;
}

const STORAGE_KEY = 'twiza-locale';

function I18nProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>('fr');

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY) as Locale | null;
      if (stored && ['fr', 'ar', 'en'].includes(stored)) {
        setLocaleState(stored);
      }
    } catch {
      // ignore
    }
  }, []);

  const setLocale = useCallback((l: Locale) => {
    setLocaleState(l);
    try {
      localStorage.setItem(STORAGE_KEY, l);
    } catch {
      // ignore
    }
    document.documentElement.lang = l;
    document.documentElement.dir = localeDir[l];
  }, []);

  const value: I18nContextValue = {
    locale,
    setLocale,
    t: translations[locale],
  };

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export default function Home() {
  return (
    <I18nProvider>
      <HomeContent />
    </I18nProvider>
  );
}

function HomeContent() {
  const [city, setCity] = useState<string>('Casablanca Mohammed V');
  const [departure, setDeparture] = useState<string>('');
  const [retour, setRetour] = useState<string>('');

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <Hero
        city={city}
        setCity={setCity}
        departure={departure}
        setDeparture={setDeparture}
        retour={retour}
        setRetour={setRetour}
      />
      <VehicleGrid vehicles={vehicles} />
      <WhyTwiza />
      <Footer />
    </div>
  );
}

function LanguageSwitcher() {
  const { locale, setLocale } = useI18n();
  return (
    <div className="flex items-center gap-1 rounded-md border border-primary-foreground/20 p-0.5">
      <Globe className="me-1.5 h-4 w-4 text-primary-foreground/60" />
      {(['fr', 'en', 'ar'] as Locale[]).map((l) => (
        <button
          key={l}
          onClick={() => setLocale(l)}
          className={`rounded px-2 py-1 text-xs font-semibold transition-colors ${
            locale === l
              ? 'bg-accent text-primary'
              : 'text-primary-foreground/70 hover:text-accent'
          }`}
        >
          {localeLabels[l]}
        </button>
      ))}
    </div>
  );
}

function Header() {
  const { t } = useI18n();
  const navItems = [t.nav.home, t.nav.offers, t.nav.agencies, t.nav.help];
  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/60 bg-primary/95 backdrop-blur supports-[backdrop-filter]:bg-primary/80">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-accent text-primary">
            <Car className="h-5 w-5" />
          </div>
          <span className="text-lg font-bold tracking-tight text-primary-foreground">
            Twiza Mobility
          </span>
        </div>
        <nav className="hidden items-center gap-8 md:flex">
          {navItems.map((item) => (
            <a
              key={item}
              href="#"
              className="text-sm font-medium text-primary-foreground/80 transition-colors hover:text-accent"
            >
              {item}
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-3">
          <LanguageSwitcher />
          <Button variant="ghost" size="sm" className="text-primary-foreground hover:bg-primary-foreground/10 hover:text-accent md:hidden">
            <Menu className="h-5 w-5" />
          </Button>
          <Button
            variant="secondary"
            size="sm"
            className="hidden bg-accent text-primary hover:bg-accent/90 sm:inline-flex"
          >
            <Phone className="me-2 h-4 w-4" />
            {t.nav.contact}
          </Button>
        </div>
      </div>
    </header>
  );
}

function Hero({
  city,
  setCity,
  departure,
  setDeparture,
  retour,
  setRetour,
}: {
  city: string;
  setCity: (v: string) => void;
  departure: string;
  setDeparture: (v: string) => void;
  retour: string;
  setRetour: (v: string) => void;
}) {
  const { t } = useI18n();
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-primary via-primary to-primary/90">
      <div
        className="absolute inset-0 opacity-10"
        style={{
          backgroundImage:
            'radial-gradient(circle at 20% 30%, hsl(28 60% 52%) 0%, transparent 40%), radial-gradient(circle at 80% 70%, hsl(28 60% 52%) 0%, transparent 40%)',
        }}
      />
      <div className="relative mx-auto max-w-7xl px-4 pb-16 pt-16 sm:px-6 sm:pt-20 lg:px-8 lg:pt-24">
        <div className="mx-auto max-w-2xl text-center">
          <Badge className="mb-4 border-accent/30 bg-accent/10 text-accent">
            {t.hero.badge}
          </Badge>
          <h1 className="text-3xl font-bold leading-tight tracking-tight text-primary-foreground sm:text-4xl lg:text-5xl">
            {t.hero.title}
          </h1>
          <p className="mt-4 text-base text-primary-foreground/70 sm:text-lg">
            {t.hero.subtitle}
          </p>
        </div>

        <Card className="mx-auto mt-10 max-w-5xl border-border/60 shadow-xl">
          <CardContent className="p-4 sm:p-6">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
              <div className="space-y-2">
                <label className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
                  <MapPin className="h-3.5 w-3.5 text-accent" />
                  {t.hero.city}
                </label>
                <Select value={city} onValueChange={setCity}>
                  <SelectTrigger className="h-11">
                    <SelectValue placeholder={t.hero.cityPlaceholder} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      <SelectLabel>{t.hero.airportsGroup}</SelectLabel>
                      {cities.slice(0, 7).map((c) => (
                        <SelectItem key={c} value={c}>
                          {t.cities[c]}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                    <SelectGroup>
                      <SelectLabel>{t.hero.citiesGroup}</SelectLabel>
                      {cities.slice(7).map((c) => (
                        <SelectItem key={c} value={c}>
                          {t.cities[c]}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <label className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
                  <CalendarDays className="h-3.5 w-3.5 text-accent" />
                  {t.hero.departureDate}
                </label>
                <Input
                  type="date"
                  value={departure}
                  onChange={(e) => setDeparture(e.target.value)}
                  className="h-11"
                />
              </div>
              <div className="space-y-2">
                <label className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
                  <CalendarDays className="h-3.5 w-3.5 text-accent" />
                  {t.hero.returnDate}
                </label>
                <Input
                  type="date"
                  value={retour}
                  onChange={(e) => setRetour(e.target.value)}
                  className="h-11"
                />
              </div>
              <div className="flex items-end">
                <Button className="h-11 w-full bg-accent text-base font-semibold text-primary hover:bg-accent/90">
                  <Search className="me-2 h-4 w-4" />
                  {t.hero.compare}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}

function VehicleGrid({ vehicles }: { vehicles: Vehicle[] }) {
  const { t } = useI18n();
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            {t.vehicles.sectionTitle}
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            {vehicles.length} {t.vehicles.sectionSubtitle}
          </p>
        </div>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <span className="font-medium">{t.vehicles.sortLabel}</span>
          <Select defaultValue="recommended">
            <SelectTrigger className="h-9 w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="recommended">{t.vehicles.sortRecommended}</SelectItem>
              <SelectItem value="price-asc">{t.vehicles.sortPriceAsc}</SelectItem>
              <SelectItem value="price-desc">{t.vehicles.sortPriceDesc}</SelectItem>
              <SelectItem value="rating">{t.vehicles.sortRating}</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {vehicles.map((v) => (
          <VehicleCard key={v.id} vehicle={v} />
        ))}
      </div>
    </section>
  );
}

function VehicleCard({ vehicle }: { vehicle: Vehicle }) {
  const { t } = useI18n();
  return (
    <Card className="group overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-xl">
      <div className="relative aspect-[16/10] overflow-hidden bg-muted">
        <img
          src={vehicle.image}
          alt={vehicle.model}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <Badge className="absolute start-3 top-3 bg-primary/90 text-primary-foreground">
          {t.categories[vehicle.category] ?? vehicle.category}
        </Badge>
      </div>
      <CardContent className="p-5">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="text-lg font-semibold leading-tight text-foreground">
              {vehicle.model}
            </h3>
            <p className="mt-0.5 text-sm text-muted-foreground">{vehicle.agency}</p>
          </div>
          <div className="flex items-center gap-1 rounded-md bg-accent/10 px-2 py-1">
            <Star className="h-3.5 w-3.5 fill-accent text-accent" />
            <span className="text-sm font-semibold text-accent-foreground">
              {vehicle.rating.toFixed(1)}
            </span>
          </div>
        </div>
        <div className="mt-5 flex items-end justify-between">
          <div>
            <span className="text-2xl font-bold text-primary">
              {vehicle.pricePerDay}
            </span>
            <span className="ms-1 text-sm text-muted-foreground">{t.vehicles.perDay}</span>
          </div>
          <Button className="bg-primary text-primary-foreground hover:bg-primary/90">
            {t.vehicles.book}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

function WhyTwiza() {
  const { t } = useI18n();
  const features = [
    { icon: BadgePercent, title: t.why.f1Title, desc: t.why.f1Desc },
    { icon: ShieldCheck, title: t.why.f2Title, desc: t.why.f2Desc },
    { icon: Headset, title: t.why.f3Title, desc: t.why.f3Desc },
  ];

  return (
    <section className="bg-secondary/50 py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            {t.why.title}
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            {t.why.subtitle}
          </p>
        </div>
        <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-3">
          {features.map((f) => {
            const Icon = f.icon;
            return (
              <div
                key={f.title}
                className="rounded-xl border border-border/60 bg-card p-6 text-center shadow-sm transition-shadow hover:shadow-md"
              >
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-accent/10">
                  <Icon className="h-6 w-6 text-accent" />
                </div>
                <h3 className="mt-4 text-lg font-semibold text-foreground">
                  {f.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {f.desc}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function Footer() {
  const { t } = useI18n();
  return (
    <footer className="bg-primary text-primary-foreground">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <div className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-accent text-primary">
                <Car className="h-5 w-5" />
              </div>
              <span className="text-lg font-bold">Twiza Mobility</span>
            </div>
            <p className="mt-4 text-sm text-primary-foreground/60">
              {t.footer.tagline}
            </p>
          </div>
          <FooterCol
            title={t.footer.citiesTitle}
            links={cities.slice(7, 12).map((c) => t.cities[c])}
          />
          <FooterCol
            title={t.footer.companyTitle}
            links={[t.footer.about, t.footer.careers, t.footer.press, t.footer.partners]}
          />
          <FooterCol
            title={t.footer.helpTitle}
            links={[t.footer.helpCenter, t.footer.contact, t.footer.terms, t.footer.privacy]}
          />
        </div>
        <div className="mt-10 border-t border-primary-foreground/10 pt-6 text-center text-sm text-primary-foreground/50">
          © {new Date().getFullYear()} Twiza Mobility. {t.footer.rights}
        </div>
      </div>
    </footer>
  );
}

function FooterCol({ title, links }: { title: string; links: string[] }) {
  return (
    <div>
      <h4 className="text-sm font-semibold uppercase tracking-wider text-accent">
        {title}
      </h4>
      <ul className="mt-4 space-y-2">
        {links.map((l) => (
          <li key={l}>
            <a
              href="#"
              className="text-sm text-primary-foreground/60 transition-colors hover:text-primary-foreground"
            >
              {l}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
