"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import Link from "next/link";

const VILLES = [
  "Rabat",
  "Salé",
  "Témara",
  "Casablanca",
  "Tanger",
  "Marrakech",
  "Fès",
  "Agadir",
];

export default function HomePage() {
  const router = useRouter();

  const [city, setCity] = useState("");
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [error, setError] = useState("");

  const handleSearch = () => {
    setError("");

    if (!city) {
      setError("Merci de choisir une ville.");
      return;
    }
    if (!start || !end) {
      setError("Merci de choisir la date et l'heure de début et de fin.");
      return;
    }
    if (new Date(end) <= new Date(start)) {
      setError("La date/heure de fin doit être après celle de début.");
      return;
    }

    const params = new URLSearchParams({ city, start, end });
    router.push(`/recherche?${params.toString()}`);
  };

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
        <h1 className="text-center text-3xl font-bold text-gray-900">
          Trouvez votre véhicule au Maroc
        </h1>
        <p className="mt-2 text-center text-gray-500">
          Comparez les offres des agences de location près de chez vous
        </p>

        <div className="mt-10 rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                Ville
              </label>
              <select
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
              >
                <option value="">Choisir une ville</option>
                {VILLES.map((v) => (
                  <option key={v} value={v}>
                    {v}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                Récupération
              </label>
              <input
                type="datetime-local"
                value={start}
                onChange={(e) => setStart(e.target.value)}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                Retour
              </label>
              <input
                type="datetime-local"
                value={end}
                onChange={(e) => setEnd(e.target.value)}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          {error && (
            <p className="mt-3 text-sm text-red-600">{error}</p>
          )}

          <Button
            onClick={handleSearch}
            className="mt-6 w-full text-white sm:w-auto"
            style={{ backgroundColor: "#B67B57" }}
          >
            Rechercher
          </Button>
        </div>
      </main>
    </div>
  );
}