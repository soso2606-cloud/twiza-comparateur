import { supabase } from "@/lib/supabaseClient";
import Link from "next/link";
import type { Metadata } from "next";

const VILLES: Record<string, string> = {
  tanger: "Tanger",
  rabat: "Rabat",
  sale: "Salé",
  temara: "Témara",
  casablanca: "Casablanca",
  marrakech: "Marrakech",
  fes: "Fès",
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
    title: `Location de voiture à ${nomVille} | Twiza Mobility`,
    description: `Comparez les meilleures offres de location de voiture à ${nomVille}. Agences locales de confiance, prix transparents, réservation en ligne.`,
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
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <p className="text-gray-500">Ville non trouvée.</p>
        <Link href="/" className="text-blue-600 underline">
          Retour à l'accueil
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
        <h1 className="text-3xl font-bold text-gray-900">
          Location de voiture à {nomVille}
        </h1>
        <p className="mt-2 text-gray-500">
          {vehicleCount > 0
            ? `${vehicleCount} véhicule${vehicleCount > 1 ? "s" : ""} disponible${vehicleCount > 1 ? "s" : ""} chez nos agences partenaires à ${nomVille}.`
            : `Découvrez bientôt nos offres de location de voiture à ${nomVille}.`}
        </p>

        <Link
          href={`/recherche?city=${encodeURIComponent(nomVille)}`}
          className="mt-6 inline-block rounded-lg px-6 py-3 text-sm font-medium text-white"
          style={{ backgroundColor: "#B67B57" }}
        >
          Voir les véhicules disponibles à {nomVille}
        </Link>

        <div className="mt-14 border-t border-gray-200 pt-8">
          <h2 className="text-lg font-semibold text-gray-900">
            Pourquoi louer une voiture à {nomVille} avec Twiza Mobility ?
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-gray-600">
            Twiza Mobility met en relation les voyageurs et résidents avec les
            meilleures agences de location de voiture à {nomVille}. Comparez
            les prix, les catégories de véhicules (économique, citadine, SUV,
            prestige) et réservez directement en ligne, sans intermédiaire ni
            frais cachés. Que vous ayez besoin d'une location courte durée
            pour un week-end ou d'une location longue durée à {nomVille},
            notre comparateur vous aide à trouver l'offre la plus adaptée à
            votre budget.
          </p>
        </div>
      </main>
    </div>
  );
}