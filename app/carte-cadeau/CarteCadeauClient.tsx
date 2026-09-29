'use client';

import { ArrowLeft, Gift, CheckCircle2 } from 'lucide-react';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabaseClient';

export default function CarteCadeauClient() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) {
      setError('Merci de renseigner votre email.');
      return;
    }
    setSubmitting(true);
    setError('');

    const { error: insertError } = await supabase.from('leads').insert({
      type: 'carte_cadeau',
      email: email.trim(),
    });

    setSubmitting(false);
    if (insertError) {
      setError('Une erreur est survenue. Merci de r\u00e9essayer.');
    } else {
      setSuccess(true);
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 text-white flex flex-col">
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

      <div className="flex-1 flex items-center justify-center px-6 py-16">
        <div className="max-w-lg w-full text-center">
          <Gift size={48} className="mx-auto mb-6 text-amber-500" />
          <h1 className="text-4xl font-light mb-4">Carte cadeau Twiza</h1>
          <p className="text-gray-400 mb-10">
            Offrez une location de v&eacute;hicule &agrave; quelqu'un que vous aimez. Cette
            fonctionnalit&eacute; arrive bient&ocirc;t, d&egrave;s que le paiement en ligne sera
            disponible sur la plateforme.
          </p>

          {success ? (
            <div className="bg-gradient-to-br from-gray-900 to-gray-950 border border-amber-500/20 rounded-xl p-8">
              <CheckCircle2 size={40} className="text-green-500 mx-auto mb-4" />
              <p>Merci ! On vous pr&eacute;vient d&egrave;s que c'est disponible.</p>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="bg-gradient-to-br from-gray-900 to-gray-950 border border-amber-500/20 rounded-xl p-8 flex flex-col gap-4"
            >
              <p className="text-sm text-amber-500">&Ecirc;TRE PR&Eacute;VENU(E) AU LANCEMENT</p>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="vous@exemple.com"
                className="w-full bg-gray-800/50 border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-amber-500"
              />
              {error && <p className="text-red-400 text-sm">{error}</p>}
              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-black font-semibold py-3 rounded-lg transition disabled:opacity-50"
              >
                {submitting ? 'Envoi...' : 'Je veux \u00eatre pr\u00e9venu(e)'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
