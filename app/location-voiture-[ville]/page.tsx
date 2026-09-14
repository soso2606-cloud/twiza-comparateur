import { supabase } from "@/lib/supabaseClient";
import Link from "next/link";
import type { Metadata } from "next";

const VILLES: Record<string, string> = {
  tanger: "Tanger",
  rabat: "Rabat",
  sale: "Sal\u00e9",
  temara: "T\u00e9mara",
  casablanca: "Casablanca",
  marrakech: "Marrakech",
  fes: "F\u00e8s",
  agadir: "Agadir",
};

export async function generateStaticParams() {
  return Object.keys(VILLES).map((ville) => ({ ville }));
}

export async function generateMetadata({
  params,
}: {
  params: { ville: string };
}): Promise<Metadata> {
  const nomVille = VILLES[params.ville] ?? params.ville;
  return {
    title: `Location de voiture \u00e0 ${nomVille} | Twiza Mobility`,
    description: `Comparez les meilleures offres de location de voiture \u00e0 ${nomVille}. Agences locales de confiance, prix transparents, r\u00e9servation en ligne.`,
    keywords: [
      `location voiture ${nomVille}`,
      `louer une voiture ${nomVille}`,
      `agence location voiture ${nomVille}`,
      `voiture pas cher ${nomVille}`,
    ],
  };
}

export default async function VillePage({
  params,
}: {
  params: { ville: string };
}) {
  const nomVille = VILLES[params.ville];

  if (!nomVille) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 text-white flex flex-col items-center justify-center px-4 py-16 text-center">
        <p className="text-gray-400 mb-4">Ville non trouv&eacute;e.</p>
        <Link href="/" className="text-amber-500 hover:text-amber-400 underline">
          Retour &agrave; l'accueil
        </Link>
      </div>
    );
  }

  const { data: agencyRows } = await supabase
    .from("agencies")
    .select("id")
    .eq("city", nomVille)
    .eq("status", "active");

  const agencyIds = (agencyRows ?? []).map((a) => a.id);

  let vehicleCount = 0;
  if (agencyIds.length > 0) {
    const { count } = await supabase
      .from("vehicles")
      .select("*", { count: "exact", head: true })
      .in("agency_id", agencyIds)
      .eq("status", "available");
    vehicleCount = count ?? 0;
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 text-white">
      <nav className="border-b border-amber-500/10 py-6 px-6 bg-slate-950/80 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <Link href="/" className="text-2xl font-light text-amber-500 hover:text-amber-400 transition">
            Twiza Mobility
          </Link>
          <nav className="hidden md:flex items-center space-x-8 text-sm">
            <Link href="/" className="text-gray-400 hover:text-amber-500 transition">Accueil</Link>
            <Link href="/recherche" className="text-gray-400 hover:text-amber-500 transition">Offres</Link>
            <Link href="/agence/connexion" className="text-gray-400 hover:text-amber-500 transition">Agences</Link>
            <Link href="/aide" className="text-gray-400 hover:text-amber-500 transition">Aide</Link>
          </nav>
        </div>
      </nav>

      <main className="max-w-3xl mx-auto px-6 py-16">
        <h1 className="text-4xl font-light mb-3">
          Location de voiture &agrave; {nomVille}
        </h1>
        <p className="text-gray-400 mb-8">
          {vehicleCount > 0
            ? `${vehicleCount} v\u00e9hicule${vehicleCount > 1 ? "s" : ""} disponible${vehicleCount > 1 ? "s" : ""} chez nos agences partenaires \u00e0 ${nomVille}.`
            : `D\u00e9couvrez bient\u00f4t nos offres de location de voiture \u00e0 ${nomVille}.`}
        </p>

        <Link
          href={`/recherche?city=${encodeURIComponent(nomVille)}`}
          className="inline-block bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-black font-semibold px-6 py-3 rounded-lg transition"
        >
          Voir les v&eacute;hicules disponibles &agrave; {nomVille}
        </Link>

        <div className="mt-16 pt-8 border-t border-amber-900/30">
          <h2 className="text-xl font-light text-amber-500 mb-3">
            Pourquoi louer une voiture &agrave; {nomVille} avec Twiza Mobility ?
          </h2>
          <p className="text-gray-400 leading-relaxed">
            Twiza Mobility met en relation les voyageurs et r&eacute;sidents avec les
            meilleures agences de location de voiture &agrave; {nomVille}. Comparez
            les prix, les cat&eacute;gories de v&eacute;hicules (&eacute;conomique, citadine, SUV,
            prestige) et r&eacute;servez directement en ligne, sans interm&eacute;diaire ni
            frais cach&eacute;s. Que vous ayez besoin d'une location courte dur&eacute;e
            pour un week-end ou d'une location longue dur&eacute;e &agrave; {nomVille},
            notre comparateur vous aide &agrave; trouver l'offre la plus adapt&eacute;e &agrave;
            votre budget.
          </p>
        </div>
      </main>
    </div>
  );
}