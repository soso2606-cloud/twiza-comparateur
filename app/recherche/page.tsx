import type { Metadata } from "next";
import RechercheClient from "./RechercheClient";

export const metadata: Metadata = {
  title: "Résultats de recherche",
  description:
    "Comparez les disponibilités et les prix de location de voiture selon vos dates et votre ville au Maroc.",
};

export default function RecherchePage() {
  return <RechercheClient />;
}
