'use client';

import { ArrowLeft, Sparkles, MapPin, CheckCircle2 } from 'lucide-react';
import { Suspense, useEffect, useState, FormEvent } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { supabase } from '@/lib/supabaseClient';
import DateRangePicker from '@/components/DateRangePicker';

interface PrestigeVehicle {
  id: string;
  agency_id: string;
  brand: string;
  model: string;
  year: number;
  price_per_day: number;
  photos: string[];
  chauffeur_available: boolean;
  chauffeur_price_per_day: number | null;
}

interface Agency {
  id: string;
  name: string;
  city: string;
  logo_url?: string | null;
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

function daysBetween(start: string, end: string): number {
  const s = new Date(start);
  const e = new Date(end);
  const diff = Math.round((e.getTime() - s.getTime()) / (1000 * 60 * 60 * 24));
  return Math.max(diff, 1);
}

function PrestigeContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [city, setCity] = useState(searchParams.get('city') || '');
  const [startDate, setStartDate] = useState(searchParams.get('pickup') || '');
  const [endDate, setEndDate] = useState(searchParams.get('return') || '');

  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [vehicles, setVehicles] = useState<PrestigeVehicle[]>([]);
  const [agencies, setAgencies] = useState<Record<string, Agency>>({});
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [chauffeurOnly, setChauffeurOnly] = useState(false);
  const [sortBy, setSortBy] = useState<'pertinence' | 'prix_asc' | 'prix_desc'>('pertinence');

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [leadError, setLeadError] = useState('');

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      setIsLoggedIn(!!data.user);
    });
  }, []);

  async function runSearch(cityValue: string) {
    setLoading(true);
    setSearched(true);

    let agencyRows: Agency[] = [];
    if (cityValue) {
      const { data } = await supabase
        .from('agencies_public')
        .select('id, name, city, logo_url')
        .ilike('city', cityValue);
      agencyRows = (data as Agency[]) ?? [];
    } else {
      const { data } = await supabase.from('agencies_public').select('id, name, city, logo_url');
      agencyRows = (data as Agency[]) ?? [];
    }

    const map: Record<string, Agency> = {};
    agencyRows.forEach((a) => {
      map[a.id] = a;
    });
    setAgencies(map);

    const agencyIds = agencyRows.map((a) => a.id);
    if (agencyIds.length === 0) {
      setVehicles([]);
      setLoading(false);
      return;
    }

    const { data: vehicleRows } = await supabase
      .from('vehicles_public')
      .select()
      .eq('category', 'Prestige')
      .in('agency_id', agencyIds);

    let bookedIds = new Set<string>();
    if (startDate && endDate) {
      const { data: booked } = await supabase.rpc('public_booked_vehicle_ids', {
        p_start: startDate,
        p_end: endDate,
      });
      bookedIds = new Set((booked as string[]) ?? []);
    }

    let available = ((vehicleRows as PrestigeVehicle[]) ?? []).filter(
      (v) => !bookedIds.has(v.id)
    );
    if (chauffeurOnly) {
      available = available.filter((v) => v.chauffeur_available);
    }
    setVehicles(available);
    setLoading(false);
  }

  useEffect(() => {
    runSearch(searchParams.get('city') || '');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handleSearch(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    runSearch(city);
  }

  async function handleLeadSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !email.trim()) {
      setLeadError('Merci de remplir au moins votre nom et votre email.');
      return;
    }
    setSubmitting(true);
    setLeadError('');

    const { error: insertError } = await supabase.from('leads').insert({
      type: 'prestige',
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim() || null,
      message: message.trim() || null,
    });

    setSubmitting(false);
    if (insertError) {
      setLeadError('Une erreur est survenue. Merci de r\u00e9essayer.');
    } else {
      setSuccess(true);
    }
  }

  const days = startDate && endDate ? daysBetween(startDate, endDate) : 1;

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 text-white">
      <nav className="border-b border-amber-500/10 py-6 px-6 bg-slate-950/80 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <button
            onClick={() => router.push('/')}
            className="flex items-center space-x-2 text-amber-500 hover:text-amber-400 transition"
          >
            <ArrowLeft size={20} />
            <span className="font-light">Retour</span>
          </button>
          <h1 className="text-2xl font-light text-amber-500">Twiza Mobility</h1>
          <div className="w-20"></div>
        </div>
      </nav>

      <div className="py-16 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <Sparkles size={40} className="mx-auto mb-4 text-amber-500" />
            <h1 className="text-5xl font-light mb-4">
              Collection <span className="text-amber-500">Prestige</span>
            </h1>
            <p className="text-gray-400 max-w-xl mx-auto">
              Une s&eacute;lection de v&eacute;hicules haut de gamme, propos&eacute;s par nos
              agences partenaires les plus exigeantes.
            </p>
          </div>

          <form
            onSubmit={handleSearch}
            className="bg-gradient-to-br from-gray-900 to-gray-950 border border-amber-500/20 rounded-2xl p-8 mb-14"
          >
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <label className="block text-sm text-amber-500 mb-3">Ville</label>
                <select
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full bg-gray-800/50 border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-amber-500"
                >
                  <option value="">Toutes les villes</option>
                  {CITIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm text-amber-500 mb-3">Dates</label>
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
                  Rechercher
                </button>
              </div>
            </div>
            <label className="flex items-center gap-2 mt-6 text-sm text-gray-400 cursor-pointer">
              <input
                type="checkbox"
                checked={chauffeurOnly}
                onChange={(e) => setChauffeurOnly(e.target.checked)}
                className="w-4 h-4 rounded bg-gray-700 border-gray-600"
              />
              Uniquement les v&eacute;hicules avec chauffeur disponible
            </label>
          </form>

          {loading && <p className="text-gray-400 text-center">Recherche en cours...</p>}


          {!loading && searched && vehicles.length > 0 && (
            <div>
              <div className="flex justify-end mb-4">
                <div className="flex items-center gap-2">
                  <label className="text-sm text-gray-400">Trier par</label>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                    className="bg-gray-800/50 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-amber-500 transition"
                  >
                    <option value="pertinence">Pertinence</option>
                    <option value="prix_asc">Prix croissant</option>
                    <option value="prix_desc">Prix d&eacute;croissant</option>
                  </select>
                </div>
              </div>
              <div className="grid md:grid-cols-3 gap-6 mb-16">
                {[...vehicles]
                  .sort((a, b) => {
                    if (sortBy === 'prix_asc') return a.price_per_day - b.price_per_day;
                    if (sortBy === 'prix_desc') return b.price_per_day - a.price_per_day;
                    return 0;
                  })
                  .map((v) => {
                const total = v.price_per_day * days;
                const reserveHref = `/reservation?vehicle=${v.id}&start=${startDate}&end=${endDate}`;
                const finalHref = isLoggedIn
                  ? reserveHref
                  : `/client/connexion?redirect=${encodeURIComponent(reserveHref)}`;

                return (
                  <div
                    key={v.id}
                    className="bg-gradient-to-br from-gray-900 to-gray-950 border border-amber-500/20 rounded-xl overflow-hidden"
                  >
                    <div className="h-48 bg-gray-800">
                      {v.photos?.[0] ? (
                        <img
                          src={v.photos[0]}
                          alt={`${v.brand} ${v.model}`}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-gray-600">
                          Pas de photo
                        </div>
                      )}
                    </div>
                    <div className="p-6">
                      <div className="flex items-start gap-3">
                        {agencies[v.agency_id]?.logo_url && (
                          <img
                            src={agencies[v.agency_id]!.logo_url!}
                            alt={agencies[v.agency_id]?.name}
                            className="h-10 w-10 rounded-lg object-cover border border-gray-700 shrink-0"
                          />
                        )}
                        <div>
                          <h3 className="text-xl font-semibold">
                            {v.brand} {v.model}
                          </h3>
                          <p className="text-gray-400 text-sm flex items-center gap-1 mt-1">
                            <MapPin size={14} className="text-amber-500" />
                            {agencies[v.agency_id]?.name} &middot; {agencies[v.agency_id]?.city}
                          </p>
                        </div>
                      </div>
                      {v.chauffeur_available && (
                        <span className="inline-block mt-2 text-xs font-semibold px-3 py-1 rounded-full bg-amber-500/20 text-amber-400">
                          &#128100; Avec chauffeur disponible
                          {v.chauffeur_price_per_day
                            ? ` (+${v.chauffeur_price_per_day.toLocaleString('fr-FR')} DH/jour)`
                            : ''}
                        </span>
                      )}
                      <div className="flex items-end justify-between mt-4">
                        <div>
                          <p className="text-amber-500 font-semibold">
                            {v.price_per_day.toLocaleString('fr-FR')} DH/jour
                          </p>
                          {startDate && endDate && (
                            <p className="text-gray-500 text-xs">
                              {total.toLocaleString('fr-FR')} DH au total
                            </p>
                          )}
                        </div>
                        <button
                          onClick={() => router.push(finalHref)}
                          className="bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-black font-semibold px-4 py-2 rounded-lg text-sm transition"
                        >
                          R&eacute;server
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
              </div>
            </div>
          )}

          {!loading && searched && vehicles.length === 0 && (
            <p className="text-center text-gray-500 mb-16">
              Aucun v&eacute;hicule Prestige disponible pour ces crit&egrave;res &mdash;
              laissez-nous votre demande ci-dessous, on vous trouve la bonne option.
            </p>
          )}

          <div className="max-w-xl mx-auto">
            {success ? (
              <div className="bg-gradient-to-br from-gray-900 to-gray-950 border border-amber-500/20 rounded-xl p-8 text-center">
                <CheckCircle2 size={44} className="text-green-500 mx-auto mb-4" />
                <p>Merci ! Notre &eacute;quipe vous recontacte tr&egrave;s vite.</p>
              </div>
            ) : (
              <form
                onSubmit={handleLeadSubmit}
                className="bg-gradient-to-br from-gray-900 to-gray-950 border border-amber-500/20 rounded-xl p-8 space-y-4"
              >
                <h2 className="text-xl font-light mb-2">Une demande sp&eacute;cifique ?</h2>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Nom complet"
                  className="w-full bg-gray-800/50 border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-amber-500"
                />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email"
                  className="w-full bg-gray-800/50 border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-amber-500"
                />
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="T&eacute;l&eacute;phone (facultatif)"
                  className="w-full bg-gray-800/50 border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-amber-500"
                />
                <textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="V&eacute;hicule recherch&eacute;, dates, ville..."
                  rows={4}
                  className="w-full bg-gray-800/50 border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-amber-500 resize-none"
                />
                {leadError && <p className="text-red-400 text-sm">{leadError}</p>}
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-black font-semibold py-3 rounded-lg transition disabled:opacity-50"
                >
                  {submitting ? 'Envoi...' : 'Envoyer ma demande'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function PrestigeClient() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-slate-950" />}>
      <PrestigeContent />
    </Suspense>
  );
}
