"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";

type Vehicle = {
  id: string;
  agency_id: string;
  brand: string;
  model: string;
  year: number;
  category: string;
  transmission: string;
  fuel: string;
  seats: number;
  price_per_day: number;
  deposit: number;
  status: string;
  photos: string[];
};

type Agency = {
  id: string;
  name: string;
  city: string;
};

function daysBetween(start: string, end: string): number {
  const s = new Date(start);
  const e = new Date(end);
  const diff = Math.round((e.getTime() - s.getTime()) / (1000 * 60 * 60 * 24));
  return Math.max(diff, 1);
}

function SearchResults() {
  const searchParams = useSearchParams();
  const city = searchParams.get("city") ?? "";
  const start = searchParams.get("start") ?? "";
  const end = searchParams.get("end") ?? "";

  const [loading, setLoading] = useState(true);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [agencies, setAgencies] = useState<Record<string, Agency>>({});

  useEffect(() => {
    (async () => {
      setLoading(true);

      console.log("DEBUG - recherche pour ville:", JSON.stringify(city));

      // 1. Find agencies in the requested city
      const { data: agencyRows, error: agencyError } = await supabase
        .from("agencies")
        .select("id, name, city, status")
        .eq("city", city)
        .eq("status", "active");

      console.log("DEBUG - agencyRows:", agencyRows);
      console.log("DEBUG - agencyError:", agencyError);

      const agencyMap: Record<string, Agency> = {};
      (agencyRows ?? []).forEach((a) => {
        agencyMap[a.id] = a as Agency;
      });
      setAgencies(agencyMap);

      const agencyIds = (agencyRows ?? []).map((a) => a.id);
      console.log("DEBUG - agencyIds:", agencyIds);

      if (agencyIds.length === 0) {
        console.log("DEBUG - Aucune agence trouvee, arret ici");
        setVehicles([]);
        setLoading(false);
        return;
      }

      // 2. Find available vehicles belonging to those agencies
      const { data: vehicleRows, error: vehicleError } = await supabase
        .from("vehicles")
        .select()
        .in("agency_id", agencyIds)
        .eq("status", "available");

      console.log("DEBUG - vehicleRows:", vehicleRows);
      console.log("DEBUG - vehicleError:", vehicleError);

      // 3. Exclude vehicles already booked (confirmed/pending) on overlapping dates
      const { data: overlappingBookings, error: bookingError } = await supabase
        .from("bookings")
        .select("vehicle_id")
        .in("status", ["pending", "confirmed"])
        .lte("start_date", end)
        .gte("end_date", start);

      console.log("DEBUG - overlappingBookings:", overlappingBookings);
      console.log("DEBUG - bookingError:", bookingError);

      const bookedVehicleIds = new Set(
        (overlappingBookings ?? [])
          .map((b) => b.vehicle_id)
          .filter((id): id is string => !!id)
      );

      const available = (vehicleRows as Vehicle[] ?? []).filter(
        (v) => !bookedVehicleIds.has(v.id)
      );

      console.log("DEBUG - available final:", available);

      setVehicles(available);
      setLoading(false);
    })();
  }, [city, start, end]);

  const days = daysBetween(start, end);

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

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <h1 className="text-2xl font-bold text-gray-900">
          Voitures disponibles à {city || "…"}
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Du {start} au {end} ({days} jour{days > 1 ? "s" : ""})
        </p>

        {loading ? (
          <p className="mt-8 text-gray-500">Recherche en cours…</p>
        ) : vehicles.length === 0 ? (
          <p className="mt-8 text-gray-500">
            Aucun véhicule disponible pour ces critères. Essayez une autre ville
            ou d'autres dates.
          </p>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {vehicles.map((v) => {
              const agency = agencies[v.agency_id];
              const total = days * Number(v.price_per_day);
              return (
                <div
                  key={v.id}
                  className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm"
                >
                  {v.photos && v.photos.length > 0 ? (
                    <img
                      src={v.photos[0]}
                      alt={`${v.brand} ${v.model}`}
                      className="h-44 w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-44 w-full items-center justify-center bg-gray-100 text-sm text-gray-400">
                      Aucune photo
                    </div>
                  )}
                  <div className="p-5">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900">
                          {v.brand} {v.model}
                        </h3>
                        <p className="text-sm text-gray-500">
                          {agency?.name} · {v.year}
                        </p>
                      </div>
                      <Badge className="bg-blue-100 text-blue-700">
                        {v.category}
                      </Badge>
                    </div>
                    <p className="mt-3 text-sm text-gray-600">
                      {v.transmission} · {v.fuel} · {v.seats} places
                    </p>
                    <div className="mt-4 flex items-end justify-between">
                      <div>
                        <span className="text-xl font-bold text-gray-900">
                          {Number(v.price_per_day).toLocaleString("fr-FR")}
                        </span>
                        <span className="text-sm text-gray-500"> MAD/jour</span>
                        <p className="text-xs text-gray-400">
                          Total : {total.toLocaleString("fr-FR")} MAD pour {days} j
                        </p>
                      </div>
                      <Link
                        href={`/reservation?vehicle=${v.id}&start=${start}&end=${end}`}
                      >
                        <Button
                          className="text-white"
                          style={{ backgroundColor: "#B67B57" }}
                        >
                          Réserver
                        </Button>
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}

export default function RecherchePage() {
  return (
    <Suspense fallback={<div className="p-8">Chargement…</div>}>
      <SearchResults />
    </Suspense>
  );
}
[dir="rtl"] body {
  font-family: var(--font-arabic), sans-serif;
}
