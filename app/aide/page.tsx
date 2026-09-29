import type { Metadata } from "next";
import AideClient from "./AideClient";

export const metadata: Metadata = {
  title: "Aide et questions fréquentes",
  description:
    "Questions fréquentes sur la réservation, le paiement et l'annulation avec Twiza Mobility.",
};

export default function AidePage() {
  return <AideClient />;
}
