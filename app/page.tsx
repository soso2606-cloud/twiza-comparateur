"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import Link from "next/link";

const CITIES = [
  "Casablanca",
  "Rabat",
  "Salé",
  "Témara",
  "Marrakech",
  "Fès",
  "Tanger",
  "Agadir",
  "Meknès",
  "Oujda",
  "Kénitra",
  "Tétouan",
  "Mohammedia",
  "El Jadida",
  "Safi",
  "Béni Mellal",
  "Nador",
  "Essaouira",
];

export default function HomePage() {
  const router = useRouter();
  const [city, setCity] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [error, setError] = useState("");

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!city || !startDate || !endDate) {
      setError("Merci de choisir une ville et des dates.");
      return;
    }
    const params = new URLSearchParams({ city, start: startDate, end: endDate });
    router.push(`/recherche?${params.toString()}`);
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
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
          <Link href="/agence/connexion">
            <Button
              variant="outline"
              className="border-white/30 text-white hover:bg-white/10 hover:text-white"
            >
              Espace agences
            </Button>
          </Link>
        </div>
      </header>

      {/* Hero + recherche */}
      <section
        className="px-4 py-16 sm:px-6 lg:px-8"
        style={{ backgroundColor: "#0C2340" }}
      >
        <div className="mx-auto max-w-3xl text-center">
          <h1 className="text-3xl font-bold text-white sm:text-4xl">
            Louez une voiture partout au Maroc
          </h1>
          <p className="mt-3 text-white/70">
            Comparez les agences locales, réservez en quelques clics.
          </p>
        </div>

        <form
          onSubmit={handleSearch}
          className="mx-auto mt-8 max-w-3xl rounded-2xl bg-white p-6 shadow-2xl"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="space-y-2">
              <Label>Ville</Label>
              <Select value={city} onValueChange={setCity}>
                <SelectTrigger>
                  <SelectValue placeholder="Choisir une ville" />
                </SelectTrigger>
                <SelectContent>
                  {CITIES.map((c) => (
                    <SelectItem key={c} value={c}>
                      {c}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="start-date">Date de début</Label>
              <Input
                id="start-date"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="end-date">Date de fin</Label>
              <Input
                id="end-date"
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
              />
            </div>
          </div>
          {error && (
            <p className="mt-3 text-sm font-medium" style={{ color: "#B8442B" }}>
              {error}
            </p>
          )}
          <Button
            type="submit"
            className="mt-5 w-full text-white"
            style={{ backgroundColor: "#B67B57" }}
          >
            Rechercher
          </Button>
        </form>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-200 bg-white px-4 py-8 sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 text-sm text-gray-500 sm:flex-row">
          <p>© {new Date().getFullYear()} Twiza Mobility</p>
          <div className="flex gap-6">
            <Link href="/" className="hover:text-gray-900">Accueil</Link>
            <Link href="/recherche" className="hover:text-gray-900">Offres</Link>
            <Link href="/agence/connexion" className="hover:text-gray-900">Agences</Link>
            <Link href="/aide" className="hover:text-gray-900">Aide</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}