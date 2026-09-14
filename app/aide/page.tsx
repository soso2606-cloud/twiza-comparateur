'use client';

import { ArrowLeft } from 'lucide-react';
import { useRouter } from 'next/navigation';

const FAQS = [
  {
    q: 'Comment r\u00e9server un v\u00e9hicule ?',
    a: "Choisissez une ville et vos dates sur la page d'accueil, puis s\u00e9lectionnez le v\u00e9hicule qui vous convient parmi les offres disponibles. Un compte est n\u00e9cessaire pour finaliser la r\u00e9servation.",
  },
  {
    q: 'Comment annuler une r\u00e9servation ?',
    a: "Contactez directement l'agence aupr\u00e8s de laquelle vous avez r\u00e9serv\u00e9 le v\u00e9hicule, ou passez par le bouton \"Signaler un probl\u00e8me\" dans votre espace client.",
  },
  {
    q: "Je suis une agence, comment m'inscrire ?",
    a: "Rendez-vous sur l'espace agences pour cr\u00e9er votre compte partenaire.",
  },
  {
    q: 'Un probl\u00e8me ou une question ?',
    a: 'Contactez-nous \u00e0 contact@twizamobility.ma',
  },
];

export default function AidePage() {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 text-white">
      <nav className="border-b border-amber-500/10 py-6 px-6 bg-slate-950/80 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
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

      <main className="max-w-3xl mx-auto px-6 py-16">
        <h1 className="text-4xl font-light mb-3">Aide &amp; FAQ</h1>
        <p className="text-gray-400 mb-12">
          Retrouvez ici les r&eacute;ponses aux questions les plus fr&eacute;quentes.
        </p>

        <div className="space-y-4">
          {FAQS.map((item) => (
            <div
              key={item.q}
              className="bg-gradient-to-br from-gray-900 to-gray-950 border border-amber-500/10 rounded-xl p-6"
            >
              <h2 className="text-lg font-semibold text-white">{item.q}</h2>
              <p className="mt-2 text-sm text-gray-400 leading-relaxed">{item.a}</p>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}