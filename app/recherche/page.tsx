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

      // 1. Find agencies in the requested city
      const { data: agencyRows } = await supabase
        .from("agencies")
        .select("id, name, city")
        .eq("city", city)
        .eq("status", "active");

      const agencyMap: Record<string, Agency> = {};
      (agencyRows ?? []).forEach((a) => {
        agencyMap[a.id] = a as Agency;
      });
      setAgencies(agencyMap);

      const agencyIds = (agencyRows ?? []).map((a) => a.id);
      if (agencyIds.length === 0) {
        setVehicles([]);
        setLoading(false);
        return;
      }

      // 2. Find available vehicles belonging to those agencies
      const { data: vehicleRows } = await supabase
        .from("vehicles")
        .select()
        .in("agency_id", agencyIds)
        .eq("status", "available");

      // 3. Exclude vehicles already booked (confirmed/pending) on overlapping dates
      const { data: overlappingBookings } = await supabase
        .from("bookings")
        .select("vehicle_id")
        .in("status", ["pending", "confirmed"])
        .lte("start_date", end)
        .gte("end_date", start);

      const bookedVehicleIds = new Set(
        (overlappingBookings ?? [])
          .map((b) => b.vehicle_id)
          .filter((id): id is string => !!id)
      );

      const available = (vehicleRows as Vehicle[] ?? []).filter(
        (v) => !bookedVehicleIds.has(v.id)
      );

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