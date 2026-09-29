import type { Metadata } from "next";
import CarriereClient from "./CarriereClient";

export const metadata: Metadata = {
  title: "Recrutement — Rejoignez Twiza Mobility",
  description:
    "Découvrez nos offres d'emploi et rejoignez l'équipe Twiza Mobility au Maroc.",
};

export default function CarrieresPage() {
  return <CarriereClient />;
}
