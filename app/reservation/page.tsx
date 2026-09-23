'use client';

import { useEffect, useState, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { ArrowLeft, MapPin, User as UserIcon, Phone, Mail, CheckCircle2, Lock } from 'lucide-react';
import { supabase } from '@/lib/supabaseClient';

interface Vehicle {
  id: string;
  agency_id: string;
  brand: string;
  model: string;
  price_per_day: number;
  category: string;
}

interface Agency {
  id: string;
  name: string;
  city: string;
}

// Frais de reservation Twiza (en euros par jour), selon la categorie du
// vehicule. C'est ce que le client paie a Twiza (via Stripe / UK Ltd) pour
// reserver. Le prix de la location lui-meme (price_per_day, en DH) est paye
// directement a l'agence, sur place, et ne transite jamais par Twiza.
const BOOKING_FEE_PER_DAY_EUR: Record<string, number> = {
  Citadine: 3,
  Berline: 6,
  SUV: 6,
  Utilitaire: 8,
  '4x4': 8,
  Prestige: 15,
};
const DEFAULT_BOOKING_FEE_PER_DAY_EUR = 5;

function getBookingFeePerDay(category: string): number {
  return BOOKING_FEE_PER_DAY_EUR[category] ?? DEFAULT_BOOKING_FEE_PER_DAY_EUR;
}

// Genere un code de confirmation simple a donner a l'agence (6 caracteres).
function generateConfirmationCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

function daysBetween(start: string, end: string): number {
  const s = new Date(start);
  const e = new Date(end);
  const diff = Math.round((e.getTime() - s.getTime()) / (1000 * 60 * 60 * 24));
  return Math.max(diff, 1);
}

function ReservationContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const vehicleId = searchParams.get('vehicle') ?? '';
  const start = searchParams.get('start') ?? '';
  const end = searchParams.get('end') ?? '';

  const [vehicle, setVehicle] = useState<Vehicle | null>(null);
  const [agency, setAgency] = useState<Agency | null>(null);
  const [loading, setLoading] = useState(true);

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [confirmationCode, setConfirmationCode] = useState('');
  const [error, setError] = useState('');
  const days = start && end ? daysBetween(start, end) : 1;

  // Prix de la location : paye par le client directement a l'agence, sur
  // place au Maroc. Affiche a titre indicatif seulement.
  const rentalPriceMad = vehicle ? vehicle.price_per_day * days : 0;

  // Frais de reservation Twiza : payes maintenant, en euros, via Stripe.
  const bookingFeePerDay = vehicle ? getBookingFeePerDay(vehicle.category) : 0;
  const bookingFeeEur = bookingFeePerDay * days;

  useEffect(() => {
    (async () => {
      // Compte obligatoire avant de reserver, comme Booking.com : si
      // personne n'est connecte, on renvoie vers la connexion en
      // gardant en memoire la reservation en cours.
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        const currentPath = `/reservation?vehicle=${vehicleId}&start=${start}&end=${end}`;
        router.push(`/client/connexion?redirect=${encodeURIComponent(currentPath)}`);
        return;
      }

      setCustomerEmail(user.email ?? '');
      const { data: clientData } = await supabase
        .from('clients')
        .select('name, phone')
        .eq('id', user.id)
        .maybeSingle();
      if (clientData) {
        setCustomerName(clientData.name ?? '');
        setCustomerPhone(clientData.phone ?? '');
      }

      setLoading(true);

      const { data: vehicleData } = await supabase
        .from('vehicles_public')
        .select()
        .eq('id', vehicleId)
        .single();

      if (vehicleData) {
        setVehicle(vehicleData as Vehicle);

        const { data: agencyData } = await supabase
          .from('agencies_public')
          .select('id, name, city')
          .eq('id', (vehicleData as Vehicle).agency_id)
          .single();

        if (agencyData) {
          setAgency(agencyData as Agency);
        }
      }

      setLoading(false);
    })();
  }, [vehicleId, start, end, router]);

  async function handleReserve(e: React.FormEvent) {
    e.preventDefault();
    setError('');

    if (!customerName || !customerPhone || !customerEmail) {
      setError('Merci de remplir tous les champs.');
      return;
    }
    if (!vehicle) return;

    setSubmitting(true);

    const {
      data: { user },
    } = await supabase.auth.getUser();

    const code = generateConfirmationCode();

    // On cree la reservation, liee au compte client connecte. Le prix de la
    // location (total_price, en DH) est indicatif : il sera paye a l'agence
    // sur place. Les frais de reservation (booking_fee_eur, en euros) sont
    // ce que le client va payer maintenant via Stripe (etape 3, a venir).
    const { data: booking, error: insertError } = await supabase
      .from('bookings')
      .insert({
        agency_id: vehicle.agency_id,
        client_id: user?.id ?? null,
        vehicle_id: vehicle.id,
        customer_name: customerName,
        customer_phone: customerPhone,
        customer_email: customerEmail,
        start_date: start,
        end_date: end,
        pickup_city: agency?.city ?? '',
        total_price: rentalPriceMad,
        booking_fee_eur: bookingFeeEur,
        confirmation_code: code,
        payment_status: 'pending',
        status: 'pending',
        source: 'comparateur',
      })
      .select('id')
      .single();

    setSubmitting(false);

    if (insertError || !booking) {
      setError(insertError?.message ?? 'Erreur lors de la réservation.');
      return;
    }

    // Paiement des frais de reservation : integration Stripe a venir
    // (etape 3). Pour l'instant, la reservation est enregistree avec le
    // statut "en attente de paiement".
    setConfirmationCode(code);

    // Envoi de l'email de confirmation, avec le code. On ne bloque jamais
    // la reservation si l'envoi de l'email echoue.
    fetch('/api/send-booking-confirmation', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        customerEmail,
        customerName,
        agencyName: agency?.name ?? '',
        startDate: start,
        endDate: end,
        totalPrice: rentalPriceMad,
        confirmationCode: code,
      }),
    }).catch(() => {});

    setSuccess(true);
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 text-white flex items-center justify-center">
        <div className="text-2xl">Chargement...</div>
      </div>
    );
  }

  if (!vehicle) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 text-white flex items-center justify-center">
        <div className="text-2xl">V&eacute;hicule introuvable</div>
      </div>
    );
  }

  if (success) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 text-white flex items-center justify-center px-6">
        <div className="text-center max-w-md">
          <CheckCircle2 size={64} className="text-green-500 mx-auto mb-6" />
          <h2 className="text-3xl font-light text-white mb-3">R&eacute;servation enregistr&eacute;e !</h2>
          <p className="text-gray-400 mb-6">
            L'agence {agency?.name} va confirmer votre r&eacute;servation tr&egrave;s
            prochainement. Vous serez contact&eacute; au {customerPhone}.
          </p>

          {confirmationCode && (
            <div className="bg-gray-900/60 border border-amber-500/30 rounded-xl p-6 mb-8">
              <div className="flex items-center justify-center gap-2 text-amber-500 mb-2">
                <Lock size={18} />
                <span className="text-sm font-medium">Votre code de confirmation</span>
              </div>
              <p className="text-4xl font-mono tracking-widest text-white mb-2">
                {confirmationCode}
              </p>
              <p className="text-xs text-gray-500">
                Donnez ce code &agrave; l'agence au moment de la remise du v&eacute;hicule. Il
                est aussi disponible &agrave; tout moment dans votre espace client, et vous a
                &eacute;t&eacute; envoy&eacute; par email.
              </p>
            </div>
          )}

          <button
            onClick={() => router.push('/client/tableau-de-bord')}
            className="bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-black font-semibold px-6 py-3 rounded-lg transition"
          >
            Voir mes r&eacute;servations
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 text-white">
      <nav className="border-b border-amber-500/10 py-6 px-6 bg-slate-950/80 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <button
            onClick={() => router.back()}
            className="flex items-center space-x-2 text-amber-500 hover:text-amber-400 transition"
          >
            <ArrowLeft size={20} />
            <span className="font-light">Retour</span>
          </button>
          <h1 className="text-2xl font-light text-amber-500">R&eacute;servation</h1>
          <div></div>
        </div>
      </nav>

      <div className="py-12 px-6">
        <div className="max-w-4xl mx-auto">
          <div className="bg-gradient-to-br from-gray-900 to-gray-950 border border-amber-500/20 rounded-2xl p-8 mb-8">
            <div className="grid grid-cols-2 gap-8">
              <div>
                <h2 className="text-3xl font-light text-amber-500 mb-6">
                  {vehicle.brand} {vehicle.model}
                </h2>

                <div className="space-y-4">
                  <div className="flex items-center space-x-3">
                    <MapPin size={20} className="text-amber-500" />
                    <div>
                      <p className="text-sm text-gray-400">Agence</p>
                      <p className="text-white">
                        {agency?.name} &middot; {agency?.city}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-3">
                    <span className="text-amber-500 font-bold text-lg">DH</span>
                    <div>
                      <p className="text-sm text-gray-400">
                        Du {start} au {end} ({days} jour{days > 1 ? 's' : ''})
                      </p>
                      <p className="text-white text-lg font-semibold">
                        {rentalPriceMad.toLocaleString('fr-FR')} DH au total
                      </p>
                      <p className="text-gray-500 text-sm">
                        {vehicle.price_per_day} DH / jour &middot; pay&eacute; directement &agrave; l'agence, sur place
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start space-x-3 bg-amber-500/5 border border-amber-500/10 rounded-lg p-3">
                    <Lock size={18} className="text-amber-500 mt-0.5 shrink-0" />
                    <div className="text-xs text-gray-400">
                      <p className="text-white font-semibold mb-1">
                        Acompte de r&eacute;servation : {bookingFeeEur.toLocaleString('fr-FR')} &euro;
                      </p>
                      <p>
                        ({bookingFeePerDay} &euro;/jour &times; {days} jour{days > 1 ? 's' : ''}) &mdash;
                        pay&eacute;s maintenant, en s&eacute;curit&eacute;, pour confirmer votre
                        r&eacute;servation. Le prix de la location ({rentalPriceMad.toLocaleString('fr-FR')} DH)
                        se paie s&eacute;par&eacute;ment, directement &agrave; l'agence, &agrave; la
                        remise du v&eacute;hicule.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-gray-800/30 rounded-xl p-6 border border-amber-500/10">
                <h3 className="text-lg font-light text-amber-500 mb-6">Vos informations</h3>

                <form onSubmit={handleReserve} className="space-y-4">
                  <div>
                    <label className="block text-sm text-gray-400 mb-2">Nom complet</label>
                    <div className="relative">
                      <UserIcon className="absolute left-3 top-3 text-amber-500/50 w-4 h-4" />
                      <input
                        type="text"
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        className="w-full bg-gray-800 border border-gray-700 rounded-lg pl-10 pr-4 py-2 text-white focus:outline-none focus:border-amber-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm text-gray-400 mb-2">T&eacute;l&eacute;phone</label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-3 text-amber-500/50 w-4 h-4" />
                      <input
                        type="tel"
                        value={customerPhone}
                        onChange={(e) => setCustomerPhone(e.target.value)}
                        className="w-full bg-gray-800 border border-gray-700 rounded-lg pl-10 pr-4 py-2 text-white focus:outline-none focus:border-amber-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm text-gray-400 mb-2">Email</label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-3 text-amber-500/50 w-4 h-4" />
                      <input
                        type="email"
                        value={customerEmail}
                        disabled
                        className="w-full bg-gray-800/50 border border-gray-700 rounded-lg pl-10 pr-4 py-2 text-gray-400"
                      />
                    </div>
                    <p className="text-xs text-gray-500 mt-1">
                      Li&eacute; &agrave; votre compte, pour retrouver cette r&eacute;servation
                      dans votre espace client.
                    </p>
                  </div>

                  {error && <p className="text-red-400 text-sm">{error}</p>}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-black font-semibold py-3 rounded-lg transition mt-6 disabled:opacity-50"
                  >
                    {submitting
                      ? 'Enregistrement...'
                      : 'Réservez votre véhicule maintenant'}
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ReservationPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-slate-950 text-white p-8">Chargement...</div>}>
      <ReservationContent />
    </Suspense>
  );
}
