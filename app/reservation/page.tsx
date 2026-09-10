"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import Link from "next/link";

type Vehicle = {
  id: string;
  agency_id: string;
  brand: string;
  model: string;
  year: number;
  price_per_day: number;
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

function ReservationForm() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const vehicleId = searchParams.get("vehicle") ?? "";
  const start = searchParams.get("start") ?? "";
  const end = searchParams.get("end") ?? "";

  const [loading, setLoading] = useState(true);
  const [vehicle, setVehicle] = useState<Vehicle | null>(null);
  const [agency, setAgency] = useState<Agency | null>(null);

  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    (async () => {
      // On exige un compte client avant de reserver, comme sur
      // Booking.com -- si personne n'est connecte, on renvoie vers la
      // connexion en gardant en memoire la page a laquelle revenir.
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        const currentPath = `/reservation?vehicle=${vehicleId}&start=${start}&end=${end}`;
        router.push(`/client/connexion?redirect=${encodeURIComponent(currentPath)}`);
        return;
      }

      setCustomerEmail(user.email ?? "");
      const { data: clientData } = await supabase
        .from("clients")
        .select("name, phone")
        .eq("id", user.id)
        .maybeSingle();
      if (clientData) {
        setCustomerName(clientData.name ?? "");
        setCustomerPhone(clientData.phone ?? "");
      }

      setLoading(true);

      const { data: vehicleData } = await supabase
        .from("vehicles_public")
        .select()
        .eq("id", vehicleId)
        .single();

      if (vehicleData) {
        setVehicle(vehicleData as Vehicle);

        const { data: agencyData } = await supabase
          .from("agencies_public")
          .select("id, name, city")
          .eq("id", (vehicleData as Vehicle).agency_id)
          .single();

        if (agencyData) {
          setAgency(agencyData as Agency);
        }
      }

      setLoading(false);
    })();
  }, [vehicleId, start, end, router]);

  const days = daysBetween(start, end);
  const totalPrice = vehicle ? days * Number(vehicle.price_per_day) : 0;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!customerName || !customerPhone || !customerEmail) {
      setError("Merci de remplir tous les champs.");
      return;
    }

    if (!vehicle) {
      setError("Véhicule introuvable.");
      return;
    }

    setSubmitting(true);

    const { error: insertError } = await supabase.from("bookings").insert({
      agency_id: vehicle.agency_id,
      vehicle_id: vehicle.id,
      customer_name: customerName,
      customer_phone: customerPhone,
      customer_email: customerEmail,
      start_date: start,
      end_date: end,
      pickup_city: agency?.city ?? "",
      total_price: totalPrice,
      status: "pending",
      source: "comparateur",
    });

    setSubmitting(false);

    if (insertError) {
      setError("Une erreur est survenue. Merci de réessayer.");
      return;
    }

    setSuccess(true);
  }

  if (loading) {
    return <div className="p-8 text-center text-gray-500">Chargement…</div>;
  }

  if (!vehicle) {
    return (
      <div className="p-8 text-center text-gray-500">
        Véhicule introuvable.{" "}
        <Link href="/recherche" className="underline">
          Retour à la recherche
        </Link>
      </div>
    );
  }

  if (success) {
    return (
      <div className="min-h-screen bg-gray-50">
        <header
          className="px-4 py-5 sm:px-6 lg:px-8"
          style={{ backgroundColor: "#0C2340" }}
        >
          <div className="mx-auto max-w-7xl">
            <Link href="/" className="text-xl font-bold text-white">
              Twiza Mobility
            </Link>
          </div>
        </header>
        <main className="mx-auto max-w-2xl px-4 py-16 text-center sm:px-6 lg:px-8">
          <h1 className="text-2xl font-bold text-gray-900">
            Demande de réservation envoyée !
          </h1>
          <p className="mt-3 text-gray-600">
            L'agence {agency?.name} va confirmer votre réservation très
            prochainement. Vous serez contacté au {customerPhone}.
          </p>
          <Link href="/" className="mt-6 inline-block underline text-gray-700">
            Retour à l'accueil
          </Link>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header
        className="px-4 py-5 sm:px-6 lg:px-8"
        style={{ backgroundColor: "#0C2340" }}
      >
        <div className="mx-auto max-w-7xl">
          <Link href="/" className="text-xl font-bold text-white">
            Twiza Mobility
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-2xl px-4 py-10 sm:px-6 lg:px-8">
        <h1 className="text-2xl font-bold text-gray-900">
          Réservation : {vehicle.brand} {vehicle.model}
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          {agency?.name} · Du {start} au {end} ({days} jour{days > 1 ? "s" : ""})
        </p>

        <div className="mt-6 rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between text-sm text-gray-600">
            <span>Prix par jour</span>
            <span>{Number(vehicle.price_per_day).toLocaleString("fr-FR")} MAD</span>
          </div>
          <div className="mt-2 flex items-center justify-between text-lg font-bold text-gray-900">
            <span>Total</span>
            <span>{totalPrice.toLocaleString("fr-FR")} MAD</span>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="mt-6 space-y-4 rounded-xl border border-gray-200 bg-white p-6 shadow-sm"
        >
          <div className="space-y-2">
            <Label htmlFor="customer-name">Nom complet</Label>
            <Input
              id="customer-name"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="Votre nom"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="customer-phone">Téléphone</Label>
            <Input
              id="customer-phone"
              value={customerPhone}
              onChange={(e) => setCustomerPhone(e.target.value)}
              placeholder="06 00 00 00 00"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="customer-email">Email</Label>
            <Input
              id="customer-email"
              type="email"
              value={customerEmail}
              disabled
              className="bg-gray-100"
            />
            <p className="text-xs text-gray-400">
              Li&eacute; &agrave; votre compte, pour retrouver cette r&eacute;servation dans votre espace client.
            </p>
          </div>

          {error && (
            <p className="text-sm font-medium" style={{ color: "#B8442B" }}>
              {error}
            </p>
          )}

          <Button
            type="submit"
            disabled={submitting}
            className="w-full text-white"
            style={{ backgroundColor: "#B67B57" }}
          >
            {submitting ? "Envoi en cours…" : "Confirmer la réservation"}
          </Button>
        </form>
      </main>
    </div>
  );
}

export default function ReservationPage() {
  return (
    <Suspense fallback={<div className="p-8">Chargement…</div>}>
      <ReservationForm />
    </Suspense>
  );
}
