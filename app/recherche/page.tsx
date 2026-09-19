'use client';

import { Heart, Star, BadgeCheck } from 'lucide-react';
import { Suspense, useEffect, useState, FormEvent } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { supabase } from '@/lib/supabaseClient';
import DateRangePicker from '@/components/DateRangePicker';
import { useLanguage } from '@/lib/i18n/LanguageContext';

type Vehicle = {
  id: string;
  agency_id: string;
  brand: string;
  model: string;
  year: number;
  category: string;
  transmission: string;
  fuel: string;
  seats: number;
  price_per_day: number;
  photos: string[];
};

type Agency = {
  id: string;
  name: string;
  city: string;
  logo_url?: string | null;
  verified?: boolean | null;
};

function daysBetween(start: string, end: string): number {
  const s = new Date(start);
  const e = new Date(end);
  const diff = Math.round((e.getTime() - s.getTime()) / (1000 * 60 * 60 * 24));
  return Math.max(diff, 1);
}

const CITIES = [
  'Casablanca',
  'Rabat',
  'Sal\u00e9',
  'T\u00e9mara',
  'Marrakech',
  'F\u00e8s',
  'Agadir',
  'Tanger',
  'Mekn\u00e8s',
  'Oujda',
];

function RechercheContent() {
  const router = useRouter();
  const { t } = useLanguage();
  const searchParams = useSearchParams();

  const [city, setCity] = useState(searchParams.get('city') || '');
  const [startDate, setStartDate] = useState(searchParams.get('pickup') || '');
  const [endDate, setEndDate] = useState(searchParams.get('return') || '');

  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(!!searchParams.get('city'));
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [agencies, setAgencies] = useState<Record<string, Agency>>({});
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [favoriteIds, setFavoriteIds] = useState<Set<string>>(new Set());
  const [sortBy, setSortBy] = useState<'pertinence' | 'prix_asc' | 'prix_desc'>('pertinence');

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      setIsLoggedIn(!!data.user);
      if (data.user) {
        supabase
          .from('favorites')
          .select('vehicle_id')
          .then(({ data: favData }) => {
            setFavoriteIds(new Set((favData ?? []).map((f) => f.vehicle_id)));
          });
      }
    });
  }, []);

  async function toggleFavorite(vehicleId: string) {
    if (!isLoggedIn) {
      router.push(
        `/client/connexion?redirect=${encodeURIComponent(
          `/recherche?city=${city}&pickup=${startDate}&return=${endDate}`
        )}`
      );
      return;
    }
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    if (favoriteIds.has(vehicleId)) {
      await supabase
        .from('favorites')
        .delete()
        .eq('client_id', user.id)
        .eq('vehicle_id', vehicleId);
      setFavoriteIds((prev) => {
        const next = new Set(prev);
        next.delete(vehicleId);
        return next;
      });
    } else {
      await supabase.from('favorites').insert({
        client_id: user.id,
        vehicle_id: vehicleId,
      });
      setFavoriteIds((prev) => new Set(prev).add(vehicleId));
    }
  }

  async function runSearch(cityValue: string, start: string, end: string) {
    setLoading(true);
    setSearched(true);

    // 1. Agences actives dans la ville (comparaison insensible a la casse)
    const { data: agencyRows } = await supabase
      .from('agencies_public')
      .select('id, name, city, logo_url, verified')
      .ilike('city', cityValue)
      .eq('status', 'active');

    const agencyMap: Record<string, Agency> = {};
    (agencyRows ?? []).forEach((a) => {
      agencyMap[a.id] = a as Agency;
    });
    setAgencies(agencyMap);

    const agencyIds = (agencyRows ?? []).map((a) => a.id);
    if (agencyIds.length === 0) {
      setVehicles([]);
      setLoading(false);
      return;
    }

    // 2. Vehicules disponibles de ces agences
    const { data: vehicleRows } = await supabase
      .from('vehicles_public')
      .select()
      .in('agency_id', agencyIds);

    // 3. Exclure les vehicules deja reserves sur ces dates (fonction publique,
    // ne renvoie jamais les coordonnees du client)
    let bookedIds = new Set<string>();
    if (start && end) {
      const { data: booked } = await supabase.rpc('public_booked_vehicle_ids', {
        p_start: start,
        p_end: end,
      });
      bookedIds = new Set((booked as string[]) ?? []);
    }

    const available = ((vehicleRows as Vehicle[]) ?? []).filter(
      (v) => !bookedIds.has(v.id)
    );
    setVehicles(available);
    setLoading(false);
  }

  useEffect(() => {
    const c = searchParams.get('city');
    const p = searchParams.get('pickup');
    const r = searchParams.get('return');
    if (c) {
      runSearch(c, p || '', r || '');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handleSearch(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!city) return;
    router.push(
      `/recherche?city=${encodeURIComponent(city)}&pickup=${encodeURIComponent(
        startDate
      )}&return=${encodeURIComponent(endDate)}`
    );
    runSearch(city, startDate, endDate);
  }

  const days = startDate && endDate ? daysBetween(startDate, endDate) : 1;

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 text-white">
      {/* Header */}
      <nav className="border-b border-amber-500/10 py-6 px-6 bg-slate-950/80 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <button
            onClick={() => router.push('/')}
            className="text-2xl font-light text-amber-500 hover:text-amber-400 transition"
          >
            Twiza Mobility
          </button>
          <div className="flex items-center space-x-6">
            <button
              onClick={() => router.push('/')}
              className="text-gray-400 hover:text-amber-500 transition"
            >
              Accueil
            </button>
            <button
              onClick={() => router.push('/aide')}
              className="text-gray-400 hover:text-amber-500 transition"
            >
              Aide
            </button>
          </div>
        </div>
      </nav>

      {/* Search Section */}
      <div className="max-w-7xl mx-auto px-6 py-12">
        <form
          onSubmit={handleSearch}
          className="bg-gradient-to-br from-gray-900 to-gray-950 border border-amber-500/20 rounded-2xl p-8 mb-12"
        >
          <h2 className="text-2xl font-light mb-8">{t('recherche_title')}</h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div>
              <label className="block text-sm text-amber-500 mb-3">{t('recherche_city_label')}</label>
              <select
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full bg-gray-800/50 border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-amber-500 transition"
              >
                <option value="">{t('recherche_city_placeholder')}</option>
                {CITIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm text-amber-500 mb-3">{t('recherche_dates_label')}</label>
              <DateRangePicker
                startDate={startDate}
                endDate={endDate}
                onChange={(start, end) => {
                  setStartDate(start);
                  setEndDate(end);
                }}
              />
            </div>

            <div className="flex items-end">
              <button
                type="submit"
                className="w-full bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-black font-semibold py-3 rounded-lg transition"
              >
                {t('recherche_search_button')}
              </button>
            </div>
          </div>
        </form>

        {/* Results */}
        {loading && <p className="text-gray-400">{t('recherche_loading')}</p>}

        {!loading && searched && (
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
              <h2 className="text-3xl font-light">
                {t('recherche_results_title')} {city}
              </h2>
              {vehicles.length > 0 && (
                <div className="flex items-center gap-2">
                  <label className="text-sm text-gray-400">{t('recherche_sort_label')}</label>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                    className="bg-gray-800/50 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-amber-500 transition"
                  >
                    <option value="pertinence">{t('recherche_sort_relevance')}</option>
                    <option value="prix_asc">{t('recherche_sort_price_asc')}</option>
                    <option value="prix_desc">{t('recherche_sort_price_desc')}</option>
                  </select>
                </div>
              )}
            </div>

            {vehicles.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[...vehicles]
                  .sort((a, b) => {
                    if (sortBy === 'prix_asc') return a.price_per_day - b.price_per_day;
                    if (sortBy === 'prix_desc') return b.price_per_day - a.price_per_day;
                    return 0;
                  })
                  .map((vehicle) => {
                  const agency = agencies[vehicle.agency_id];
                  const total = vehicle.price_per_day * days;
                  const reserveHref = `/reservation?vehicle=${vehicle.id}&start=${startDate}&end=${endDate}`;
                  const finalHref = isLoggedIn
                    ? reserveHref
                    : `/client/connexion?redirect=${encodeURIComponent(reserveHref)}`;

                  return (
                    <div
                      key={vehicle.id}
                      className="bg-gradient-to-br from-gray-900 to-gray-950 border border-amber-500/10 hover:border-amber-500/30 rounded-xl overflow-hidden transition group"
                    >
                      <div className="relative h-48 bg-gray-800 overflow-hidden">
                        {vehicle.photos?.[0] ? (
                          <img
                            src={vehicle.photos[0]}
                            alt={`${vehicle.brand} ${vehicle.model}`}
                            className="w-full h-full object-cover group-hover:scale-110 transition duration-300"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-gray-600">
                            Pas de photo
                          </div>
                        )}
                        <button
                          onClick={() => toggleFavorite(vehicle.id)}
                          className="absolute top-3 right-3 flex h-11 w-11 items-center justify-center rounded-full bg-black/60 text-white transition hover:bg-black"
                        >
                          <Heart
                            size={22}
                            fill={favoriteIds.has(vehicle.id) ? '#f59e0b' : 'none'}
                            className={favoriteIds.has(vehicle.id) ? 'text-amber-500' : 'text-white'}
                          />
                        </button>
                      </div>

                      <div className="p-6">
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex items-start gap-3">
                            {agency?.logo_url && (
                              <img
                                src={agency.logo_url}
                                alt={agency.name}
                                className="h-10 w-10 rounded-lg object-cover border border-gray-700 shrink-0"
                              />
                            )}
                            <div>
                              <h3 className="text-xl font-semibold text-white">
                                {vehicle.brand} {vehicle.model}
                              </h3>
                              <p className="text-gray-400 text-sm flex items-center gap-1">
                                {agency?.name ?? 'Agence'} &middot; {vehicle.year}
                                {agency?.verified && (
                                  <span
                                    title="Agence v&eacute;rifi&eacute;e par Twiza"
                                    className="inline-flex items-center gap-0.5 text-amber-400"
                                  >
                                    <BadgeCheck size={14} />
                                  </span>
                                )}
                              </p>
                            </div>
                          </div>
                          <span className="text-xs font-semibold px-3 py-1 rounded-full bg-amber-500/20 text-amber-400">
                            {vehicle.category}
                          </span>
                        </div>

                        <div className="grid grid-cols-2 gap-2 mb-4 text-sm text-gray-400">
                          <div>&bull; {vehicle.transmission}</div>
                          <div>&bull; {vehicle.fuel}</div>
                          <div>&bull; {vehicle.seats} places</div>
                        </div>

                        <div className="flex items-end justify-between pt-4 border-t border-gray-800">
                          <div>
                            <div className="text-gray-400 text-sm">{t('recherche_from')}</div>
                            <div className="text-2xl font-bold text-amber-500">
                              {vehicle.price_per_day} DH
                            </div>
                            <div className="text-gray-500 text-xs">
                              {t('recherche_per_day')} &middot; {total.toLocaleString('fr-FR')} DH {t('recherche_total')}
                            </div>
                          </div>
                          <button
                            onClick={() => router.push(finalHref)}
                            className="bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-black font-semibold px-4 py-2 rounded-lg transition"
                          >
                            {t('recherche_reserve_button')}
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="bg-gradient-to-br from-gray-900 to-gray-950 border border-amber-500/10 rounded-xl p-12 text-center">
                <p className="text-gray-400 mb-4">
                  {t('recherche_no_results')}
                </p>
                <p className="text-gray-500 text-sm">
                  Essayez une autre ville ou une autre date
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default function RecherchePage() {
  return (
    <Suspense fallback={<div className="p-8 bg-slate-950 min-h-screen text-white">Chargement...</div>}>
      <RechercheContent />
    </Suspense>
  );
}
