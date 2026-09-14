'use client';

import { ArrowLeft, Briefcase, TrendingUp, Users, CheckCircle2 } from 'lucide-react';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabaseClient';

const ROLES = [
  {
    title: 'Commercial(e) terrain',
    desc: "D\u00e9marchage d'agences de location partout au Maroc pour rejoindre le r\u00e9seau Twiza.",
  },
  {
    title: 'Charg\u00e9(e) de partenariats',
    desc: 'D\u00e9veloppement et suivi des relations avec les agences partenaires existantes.',
  },
  {
    title: 'Support client',
    desc: 'Accompagnement des clients et des agences au quotidien sur la plateforme.',
  },
];

export default function CarrierePage() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !email.trim()) {
      setError('Merci de remplir au moins votre nom et votre email.');
      return;
    }
    setSubmitting(true);
    setError('');

    const { error: insertError } = await supabase.from('leads').insert({
      type: 'carriere',
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim() || null,
      message: message.trim() || null,
    });

    setSubmitting(false);
    if (insertError) {
      setError('Une erreur est survenue. Merci de r&eacute;essayer.');
    } else {
      setSuccess(true);
    }
  }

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
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <Briefcase size={40} className="mx-auto mb-4 text-amber-500" />
            <h1 className="text-4xl font-light mb-4">Rejoignez l'&eacute;quipe Twiza</h1>
            <p className="text-gray-400 max-w-xl mx-auto">
              On construit le premier r&eacute;seau national de location de v&eacute;hicules au
              Maroc. On cherche des personnes motiv&eacute;es, notamment pour le d&eacute;veloppement
              commercial.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6 mb-16">
            {ROLES.map((role) => (
              <div
                key={role.title}
                className="bg-gradient-to-br from-gray-900 to-gray-950 border border-amber-500/20 rounded-xl p-6"
              >
                <TrendingUp className="text-amber-500 mb-3" size={24} />
                <h3 className="text-lg font-semibold mb-2">{role.title}</h3>
                <p className="text-gray-400 text-sm">{role.desc}</p>
              </div>
            ))}
          </div>

          <div className="max-w-xl mx-auto">
            {success ? (
              <div className="bg-gradient-to-br from-gray-900 to-gray-950 border border-amber-500/20 rounded-xl p-8 text-center">
                <CheckCircle2 size={48} className="text-green-500 mx-auto mb-4" />
                <p className="text-lg">
                  Merci ! Votre candidature a bien &eacute;t&eacute; re&ccedil;ue, on vous
                  recontacte rapidement.
                </p>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                className="bg-gradient-to-br from-gray-900 to-gray-950 border border-amber-500/20 rounded-xl p-8 space-y-4"
              >
                <h2 className="text-xl font-light mb-4 flex items-center gap-2">
                  <Users size={20} className="text-amber-500" />
                  Postuler
                </h2>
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
                  placeholder="Poste souhait&eacute;, exp&eacute;rience..."
                  rows={4}
                  className="w-full bg-gray-800/50 border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-amber-500 resize-none"
                />
                {error && <p className="text-red-400 text-sm">{error}</p>}
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-black font-semibold py-3 rounded-lg transition disabled:opacity-50"
                >
                  {submitting ? 'Envoi...' : 'Envoyer ma candidature'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}