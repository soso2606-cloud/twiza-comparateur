import type { Metadata } from "next";
import PrestigeClient from "./PrestigeClient";

export const metadata: Metadata = {
  title: "Location de voitures de prestige au Maroc",
  description:
    "Louez des véhicules de prestige et de luxe au Maroc : Casablanca, Marrakech, Rabat. Réservation sur devis.",
};

export default function PrestigePage() {
  return <PrestigeClient />;
}
