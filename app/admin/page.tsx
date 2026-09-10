"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

const VILLES = [
  "Rabat",
  "Sal\u00e9",
  "T\u00e9mara",
  "Casablanca",
  "Tanger",
  "Marrakech",
  "F\u00e8s",
  "Agadir",
];

function ZelligeMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 400 400"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <pattern id="zellige" width="100" height="100" patternUnits="userSpaceOnUse">
          <g stroke="#C89B3C" strokeWidth="1.5" fill="none" opacity="0.55">
            <path d="M50 5 L70 30 L95 50 L70 70 L50 95 L30 70 L5 50 L30 30 Z" />
            <circle cx="50" cy="50" r="14" stroke="#A8552E" opacity="0.7" />
          </g>
        </pattern>
      </defs>
      <rect width="400" height="400" fill="url(#zellige)" />
    </svg>
  );
}

export default function HomePage() {
  const router = useRouter();

  useEffect(() => {
    // Un lien de confirmation d'inscription (client ou agence) atterrit
    // toujours ici, avec un jeton dans l'adresse (apres le #). On
    // redirige automatiquement vers le bon dashboard plutot que de
    // laisser le visiteur sur la page d'accueil sans rien comprendre.
    if (window.location.hash.includes("access_token")) {
      router.replace("/client/tableau-de-bord");
    }
  }, [router]);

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
      setError("Merci de choisir la date et l'heure de d\u00e9but et de fin.");
      return;
    }
    if (new Date(end) <= new Date(start)) {
      setError("La date/heure de fin doit \u00eatre apr\u00e8s celle de d\u00e9but.");
      return;
    }

    const params = new URLSearchParams({ city, start, end });
    router.push(`/recherche?${params.toString()}`);
  };

  return (
    <div className="min-h-screen bg-[#F6F1E7]">
      <header className="border-b border-[#10312B]/10 bg-[#10312B] px-4 py-4 sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          <Link
            href="/"
            className="font-[family-name:var(--font-display)] text-xl italic text-[#F6F1E7]"
          >
            Twiza Mobility
          </Link>
          <nav className="flex items-center gap-6 text-sm text-[#F6F1E7]/60">
            <Link href="/" className="hover:text-[#F6F1E7]">Accueil</Link>
            <Link href="/recherche" className="hover:text-[#F6F1E7]">Offres</Link>
            <Link href="/client/connexion" className="hover:text-[#F6F1E7]">Mon compte</Link>
            <Link href="/agence/connexion" className="hover:text-[#F6F1E7]">Agences</Link>
            <Link href="/aide" className="hover:text-[#F6F1E7]">Aide</Link>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-5 lg:items-center">
          <div className="lg:col-span-3">
            <p className="text-sm font-medium tracking-wide text-[#A8552E]">
              R&eacute;seau Twiza &mdash; agences ind&eacute;pendantes v&eacute;rifi&eacute;es
            </p>
            <h1 className="mt-3 font-[family-name:var(--font-display)] text-4xl font-medium leading-[1.1] text-[#22201B] sm:text-5xl">
              Trouvez votre voiture, partout au Maroc.
            </h1>
            <p className="mt-4 max-w-md text-[17px] leading-relaxed text-[#22201B]/70">
              Comparez les agences pr&egrave;s de chez vous, r&eacute;servez en
              quelques minutes, et roulez l'esprit tranquille.
            </p>

            <div className="mt-10 rounded-2xl border border-[#22201B]/10 bg-white">
              <div className="grid grid-cols-1 divide-y divide-[#22201B]/10 rounded-t-2xl sm:grid-cols-3 sm:divide-x sm:divide-y-0">
                <div className="px-5 py-4">
                  <label className="block text-xs font-medium uppercase tracking-wide text-[#22201B]/50">
                    Ville
                  </label>
                  <select
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="mt-1 w-full bg-transparent text-sm text-[#22201B] outline-none"
                  >
                    <option value="">Choisir une ville</option>
                    {VILLES.map((v) => (
                      <option key={v} value={v}>
                        {v}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="px-5 py-4">
                  <label className="block text-xs font-medium uppercase tracking-wide text-[#22201B]/50">
                    R&eacute;cup&eacute;ration
                  </label>
                  <input
                    type="datetime-local"
                    value={start}
                    onChange={(e) => setStart(e.target.value)}
                    className="mt-1 w-full bg-transparent text-sm text-[#22201B] outline-none"
                  />
                </div>

                <div className="px-5 py-4">
                  <label className="block text-xs font-medium uppercase tracking-wide text-[#22201B]/50">
                    Retour
                  </label>
                  <input
                    type="datetime-local"
                    value={end}
                    onChange={(e) => setEnd(e.target.value)}
                    className="mt-1 w-full bg-transparent text-sm text-[#22201B] outline-none"
                  />
                </div>
              </div>

              <button
                onClick={handleSearch}
                className="w-full rounded-b-2xl bg-[#C89B3C] px-5 py-4 text-sm font-semibold text-[#22201B] transition-colors hover:bg-[#B98A2E]"
              >
                Comparer les offres
              </button>
            </div>

            {error && (
              <p className="mt-3 text-sm text-[#A8552E]">{error}</p>
            )}
          </div>

          <div className="hidden lg:col-span-2 lg:block">
            <div className="aspect-square w-full overflow-hidden rounded-2xl bg-[#10312B]">
              <ZelligeMark className="h-full w-full" />
            </div>
          </div>
        </div>

        <div className="mt-24 border-t border-[#22201B]/10 pt-16">
          <div className="grid gap-10 lg:grid-cols-5 lg:items-start">
            <div className="lg:col-span-2">
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#C89B3C]/15">
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="#A8552E" strokeWidth="2">
                  <path d="M9 12l2 2 4-4" strokeLinecap="round" strokeLinejoin="round" />
                  <circle cx="12" cy="12" r="9" strokeLinecap="round" />
                </svg>
              </div>
              <h2 className="mt-4 font-[family-name:var(--font-display)] text-2xl font-medium text-[#22201B]">
                Rejoindre le R&eacute;seau Twiza
              </h2>
            </div>
            <div className="lg:col-span-3">
              <p className="max-w-xl text-[16px] leading-relaxed text-[#22201B]/70">
                Twiza n'est pas une agence de location &mdash; c'est un
                r&eacute;seau qui connecte des agences ind&eacute;pendantes
                entre elles et avec les clients. V&eacute;hicules
                partag&eacute;s entre agences en cas de forte demande,
                visibilit&eacute; aupr&egrave;s de milliers de clients, et
                une gestion compl&egrave;te de votre flotte, le tout dans un
                seul outil.
              </p>
              <Link
                href="/agence/connexion"
                className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#10312B] px-5 py-3 text-sm font-medium text-[#F6F1E7] hover:bg-[#0C2822]"
              >
                Rejoindre le r&eacute;seau
              </Link>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
