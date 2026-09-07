"use client";

import Link from "next/link";

export default function AidePage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <header
        className="px-4 py-5 sm:px-6 lg:px-8"
        style={{ backgroundColor: "#0C2340" }}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <Link href="/" className="text-xl font-bold text-white">
            Twiza Mobility
          </Link>
          <nav className="flex items-center gap-6 text-sm text-white/70">
            <Link href="/" className="hover:text-white">Accueil</Link>
            <Link href="/recherche" className="hover:text-white">Offres</Link>
            <Link href="/agence/connexion" className="hover:text-white">Agences</Link>
            <Link href="/aide" className="hover:text-white">Aide</Link>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-bold text-gray-900">Aide & FAQ</h1>
        <p className="mt-2 text-gray-500">
          Retrouvez ici les réponses aux questions les plus fréquentes.
        </p>

        <div className="mt-10 space-y-6">
          <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-gray-900">
              Comment réserver un véhicule ?
            </h2>
            <p className="mt-2 text-sm text-gray-600">
              Choisissez une ville et vos dates sur la page d'accueil, puis
              sélectionnez le véhicule qui vous convient parmi les offres
              disponibles.
            </p>
          </div>

          <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-gray-900">
              Comment annuler une réservation ?
            </h2>
            <p className="mt-2 text-sm text-gray-600">
              Contactez directement l'agence auprès de laquelle vous avez
              réservé le véhicule.
            </p>
          </div>

          <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-gray-900">
              Je suis une agence, comment m'inscrire ?
            </h2>
            <p className="mt-2 text-sm text-gray-600">
              Rendez-vous sur{" "}
              <Link href="/agence/connexion" className="text-blue-600 underline">
                l'espace agences
              </Link>{" "}
              pour créer votre compte partenaire.
            </p>
          </div>

          <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-gray-900">
              Un problème ou une question ?
            </h2>
            <p className="mt-2 text-sm text-gray-600">
              Contactez-nous à l'adresse : contact@twiza-mobility.com
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}