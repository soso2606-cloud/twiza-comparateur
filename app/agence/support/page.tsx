'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, MessageCircle, Mail, Phone } from 'lucide-react';
import { supabase } from '@/lib/supabaseClient';

export default function AgenceSupportPage() {
  const router = useRouter();
  const [agencyName, setAgencyName] = useState('');
  const [agencyPhone, setAgencyPhone] = useState<string | null>(null);
  const [contactEmail, setContactEmail] = useState<string | null>(null);

  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [reference, setReference] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;
      setContactEmail(user.email ?? null);

      const { data } = await supabase
        .from('agencies')
        .select('name, phone')
        .eq('owner_id', user.id)
        .maybeSingle();
      if (data) {
        setAgencyName(data.name);
        setAgencyPhone(data.phone);
      }
    })();
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    if (!subject.trim() || !message.trim()) {
      setError('Merci de remplir le sujet et le message.');
      return;
    }
    setSubmitting(true);

    const { data: refData } = await supabase.rpc('generate_ticket_reference');
    const ref = (refData as string) ?? `TWZ-${Date.now()}`;

    const { error: insertError } = await supabase.from('support_tickets').insert({
      reference: ref,
      source: 'agence',
      contact_name: agencyName || 'Agence',
      contact_email: contactEmail,
      contact_phone: agencyPhone,
      subject: subject.trim(),
      message: message.trim(),
    });

    setSubmitting(false);

    if (insertError) {
      setError("Échec de l'envoi. Merci de réessayer.");
      return;
    }

    setReference(ref);
    setSubject('');
    setMessage('');
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 text-white flex flex-col">
      <nav className="border-b border-amber-500/10 py-6 px-6">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <button
            onClick={() => router.push('/agence/tableau-de-bord')}
            className="flex items-center space-x-2 text-amber-500 hover:text-amber-400 transition"
          >
            <ArrowLeft size={20} />
            <span className="font-light">Retour</span>
          </button>
          <h1 className="text-2xl font-light text-amber-500">Twiza Mobility</h1>
          <div className="w-20"></div>
        </div>
      </nav>

      <div className="flex-1 px-6 py-12">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-light mb-2">Support Twiza</h2>
            <p className="text-amber-500 font-medium">Disponible 7j/7 · 24h/24</p>
            <p className="text-gray-400 mt-2">
              Une question, un problème technique, un litige avec un client ? Notre équipe vous répond.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-12">
            <a
              href="https://wa.me/212600000000"
              target="_blank"
              rel="noopener noreferrer"
              className="bg-gradient-to-br from-gray-900 to-gray-950 border border-amber-500/20 rounded-xl p-6 text-center hover:border-amber-500/50 transition"
            >
              <MessageCircle className="mx-auto mb-3 text-amber-500" size={28} />
              <div className="font-light mb-1">WhatsApp</div>
              <div className="text-sm text-gray-500">Réponse la plus rapide</div>
            </a>
            <a
              href="tel:+212600000000"
              className="bg-gradient-to-br from-gray-900 to-gray-950 border border-amber-500/20 rounded-xl p-6 text-center hover:border-amber-500/50 transition"
            >
              <Phone className="mx-auto mb-3 text-amber-500" size={28} />
              <div className="font-light mb-1">Téléphone</div>
              <div className="text-sm text-gray-500">+212 6XX XXX XXX</div>
            </a>
            <a
              href="mailto:contact@twizamobility.com"
              className="bg-gradient-to-br from-gray-900 to-gray-950 border border-amber-500/20 rounded-xl p-6 text-center hover:border-amber-500/50 transition"
            >
              <Mail className="mx-auto mb-3 text-amber-500" size={28} />
              <div className="font-light mb-1">Email</div>
              <div className="text-sm text-gray-500">contact@twizamobility.com</div>
            </a>
          </div>

          <div className="bg-gradient-to-br from-gray-900 to-gray-950 border border-amber-500/20 rounded-2xl p-8">
            <h3 className="text-xl font-light mb-6">Ou envoyez-nous un message directement</h3>

            {reference ? (
              <div className="text-center py-8">
                <p className="text-white mb-2">Votre message a bien été envoyé.</p>
                <p className="text-amber-500 font-semibold">Référence : {reference}</p>
                <p className="text-gray-400 text-sm mt-4">
                  L'équipe Support Twiza revient vers vous dans les meilleurs délais.
                </p>
                <button
                  onClick={() => setReference(null)}
                  className="mt-6 text-amber-500 hover:text-amber-400 text-sm font-semibold transition"
                >
                  Envoyer un autre message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <label className="block text-sm text-amber-500 mb-2 font-light">Sujet</label>
                  <input
                    type="text"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="Ex : problème avec une réservation"
                    className="w-full bg-gray-800/50 border border-gray-700 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-amber-500 transition"
                  />
                </div>
                <div>
                  <label className="block text-sm text-amber-500 mb-2 font-light">Message</label>
                  <textarea
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    rows={5}
                    placeholder="Décrivez votre problème en détail"
                    className="w-full bg-gray-800/50 border border-gray-700 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-amber-500 transition"
                  />
                </div>
                {error && <p className="text-red-400 text-sm">{error}</p>}
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 disabled:from-gray-600 disabled:to-gray-500 text-black font-semibold py-3 rounded-lg transition"
                >
                  {submitting ? 'Envoi…' : 'Envoyer le message'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
