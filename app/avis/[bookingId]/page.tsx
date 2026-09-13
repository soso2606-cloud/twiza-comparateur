'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { ArrowLeft, Star, CheckCircle2 } from 'lucide-react';
import { supabase } from '@/lib/supabaseClient';

interface Booking {
  id: string;
  agency_id: string;
  agency_name: string;
}

export default function AvisPage() {
  const router = useRouter();
  const params = useParams();
  const bookingId = params?.bookingId as string;

  const [booking, setBooking] = useState<Booking | null>(null);
  const [clientName, setClientName] = useState('');
  const [loading, setLoading] = useState(true);
  const [note, setNote] = useState(5);
  const [commentaire, setCommentaire] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    (async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        router.push('/client/connexion');
        return;
      }

      const { data: clientData } = await supabase
        .from('clients')
        .select('name')
        .eq('id', user.id)
        .maybeSingle();
      if (clientData) setClientName(clientData.name);

      // my_bookings() ne renvoie que les reservations du client
      // connecte -- impossible de laisser un avis sur la reservation
      // de quelqu'un d'autre.
      const { data: bookings } = await supabase.rpc('my_bookings');
      const match = (bookings ?? []).find((b: { id: string }) => b.id === bookingId);

      if (match) {
        setBooking({
          id: match.id,
          agency_id: match.agency_id,
          agency_name: match.agency_name,
        });
      }
      setLoading(false);
    })();
  }, [bookingId, router]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!booking) return;
    setSubmitting(true);
    setError('');

    const { error: insertError } = await supabase.from('reviews').insert({
      agency_id: booking.agency_id,
      customer_name: clientName || 'Client',
      rating: note,
      comment: commentaire.trim() || null,
    });

    setSubmitting(false);
    if (insertError) {
      setError(insertError.message);
    } else {
      setSuccess(true);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 text-white flex items-center justify-center">
        <p className="text-gray-400">Chargement...</p>
      </div>
    );
  }

  if (!booking) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 text-white flex items-center justify-center">
        <p className="text-gray-400">R&eacute;servation introuvable.</p>
      </div>
    );
  }

  if (success) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 text-white flex items-center justify-center px-6">
        <div className="text-center max-w-md">
          <CheckCircle2 size={56} className="text-green-500 mx-auto mb-6" />
          <h2 className="text-2xl font-light mb-3">Merci pour votre avis !</h2>
          <button
            onClick={() => router.push('/client/tableau-de-bord')}
            className="mt-4 bg-gradient-to-r from-amber-600 to-amber-500 text-black font-semibold px-6 py-3 rounded-lg transition"
          >
            Retour &agrave; mes r&eacute;servations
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
          <h1 className="text-2xl font-light text-amber-500">Laisser un avis</h1>
          <div></div>
        </div>
      </nav>

      <div className="py-12 px-6">
        <div className="max-w-2xl mx-auto">
          <div className="bg-gradient-to-br from-gray-900 to-gray-950 border border-amber-500/20 rounded-2xl p-8">
            <h2 className="text-2xl font-light mb-8">
              Votre exp&eacute;rience avec {booking.agency_name} ?
            </h2>

            <form onSubmit={handleSubmit} className="space-y-8">
              <div>
                <label className="block text-sm text-amber-500 mb-4 font-light">NOTE</label>
                <div className="flex space-x-4">
                  {[1, 2, 3, 4, 5].map((num) => (
                    <button
                      key={num}
                      type="button"
                      onClick={() => setNote(num)}
                      className={`transition ${
                        note >= num ? 'text-amber-400' : 'text-gray-600 hover:text-amber-500'
                      }`}
                    >
                      <Star size={32} fill={note >= num ? 'currentColor' : 'none'} />
                    </button>
                  ))}
                </div>
                <p className="text-gray-400 text-sm mt-2">Note : {note}/5</p>
              </div>

              <div>
                <label className="block text-sm text-amber-500 mb-3 font-light">
                  COMMENTAIRE (facultatif)
                </label>
                <textarea
                  value={commentaire}
                  onChange={(e) => setCommentaire(e.target.value)}
                  placeholder="Partagez votre exp&eacute;rience..."
                  className="w-full bg-gray-800/50 border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-amber-500 resize-none h-32"
                />
              </div>

              {error && <p className="text-red-400 text-sm">{error}</p>}

              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-black font-semibold py-3 rounded-lg transition disabled:opacity-50"
              >
                {submitting ? 'Envoi en cours...' : 'Valider mon avis'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
