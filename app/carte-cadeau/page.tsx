import type { Metadata } from "next";
import CarteCadeauClient from "./CarteCadeauClient";

export const metadata: Metadata = {
  title: "Carte cadeau",
  description:
    "Offrez une carte cadeau pour la location de voiture au Maroc, valable sur toutes les agences partenaires Twiza.",
};

export default function CarteCadeauPage() {
  return <CarteCadeauClient />;
}
