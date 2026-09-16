"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";
import { Button } from "@/components/ui/button";

type Booking = {
  id: string;
  agency_id: string;
  customer_name: string;
  customer_phone: string | null;
  start_date: string;
  end_date: string;
  total_price: number;
  status: string;
  source?: string;
  vehicle_id?: string | null;
  customer_email?: string | null;
};

type Vehicle = {
  id: string;
  brand: string;
  model: string;
  year: number;
  plate: string;
  category: string;
  price_per_day: number;
  deposit: number;
};

type Agency = {
  id: string;
  name: string;
  city: string;
  phone: string | null;
  logo_url?: string | null;
};

function daysBetween(start: string, end: string): number {
  const s = new Date(start);
  const e = new Date(end);
  const diff = Math.round((e.getTime() - s.getTime()) / (1000 * 60 * 60 * 24));
  return Math.max(diff, 1);
}

function formatDate(d: string): string {
  return new Date(d).toLocaleDateString("fr-FR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

export default function ContratPage() {
  const params = useParams();
  const id = params.id as string;
  const [booking, setBooking] = useState<Booking | null>(null);
  const [vehicle, setVehicle] = useState<Vehicle | null>(null);
  const [agency, setAgency] = useState<Agency | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    (async () => {
      const { data: bookingData, error: bookingError } = await supabase
        .from("bookings")
        .select()
        .eq("id", id)
        .maybeSingle();

      if (bookingError || !bookingData) {
        setError(bookingError?.message ?? "Réservation introuvable.");
        setLoading(false);
        return;
      }

      const b = bookingData as Booking;
      // Meme regle que le dashboard : numero masque tant que la
      // reservation venue du comparateur n'est pas confirmee.
      if (b.source === "comparateur" && b.status !== "confirmed") {
        b.customer_phone = null;
        b.customer_email = null;
      }
      setBooking(b);

      const [agencyRes, vehicleRes] = await Promise.all([
        supabase.from("agencies").select().eq("id", b.agency_id).maybeSingle(),
        b.vehicle_id
          ? supabase.from("vehicles").select().eq("id", b.vehicle_id).maybeSingle()
          : Promise.resolve({ data: null, error: null }),
      ]);

      if (agencyRes.data) setAgency(agencyRes.data as Agency);
      if (vehicleRes.data) setVehicle(vehicleRes.data as Vehicle);
      setLoading(false);
    })();
  }, [id]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white">
        <p className="text-gray-500">Chargement du contrat…</p>
      </div>
    );
  }

  if (error || !booking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white">
        <p className="text-sm font-medium" style={{ color: "#B8442B" }}>
          {error || "Réservation introuvable."}
        </p>
      </div>
    );
  }

  const numDays = daysBetween(booking.start_date, booking.end_date);
  const pricePerDay = vehicle
    ? Number(vehicle.price_per_day)
    : Number(booking.total_price) / numDays;
  const deposit = vehicle ? Number(vehicle.deposit) : 0;

  return (
    <div className="min-h-screen bg-white">
      <div className="mx-auto max-w-4xl px-6 py-8 print:px-0 print:py-0">
        <div className="mb-6 print:hidden">
          <Button
            onClick={() => window.print()}
            className="text-white"
            style={{ backgroundColor: "#B67B57" }}
          >
            Imprimer
          </Button>
        </div>

        <div className="rounded-lg border border-gray-200 p-8 print:border-0 print:p-0">
          {/* En-tête agence */}
          <div className="mb-8 flex items-start gap-4 border-b border-gray-200 pb-6">
            {agency?.logo_url && (
              <img
                src={agency.logo_url}
                alt={agency.name}
                className="h-14 w-14 rounded-lg object-cover border border-gray-200"
              />
            )}
            <div>
              <h1 className="text-xl font-bold text-gray-900">
                {agency?.name ?? "Agence"}
              </h1>
              <p className="text-sm text-gray-600">{agency?.city ?? ""}</p>
              {agency?.phone && (
                <p className="text-sm text-gray-600">Tél : {agency.phone}</p>
              )}
            </div>
          </div>

          {/* Titre */}
          <div className="mb-8 text-center">
            <h2 className="text-2xl font-bold text-gray-900">
              Contrat de location de véhicule
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              N° {booking.id.slice(0, 8).toUpperCase()}
            </p>
          </div>

          {/* Locataire */}
          <Section title="Locataire">
            <Row label="Nom" value={booking.customer_name} />
            <Row label="Téléphone" value={booking.customer_phone ?? "—"} />
            <Row label="Email" value={booking.customer_email ?? "—"} />
          </Section>

          {/* Véhicule */}
          <Section title="Véhicule">
            <Row label="Marque" value={vehicle?.brand ?? "—"} />
            <Row label="Modèle" value={vehicle?.model ?? "—"} />
            <Row label="Année" value={vehicle?.year?.toString() ?? "—"} />
            <Row label="Immatriculation" value={vehicle?.plate ?? "—"} />
            <Row label="Catégorie" value={vehicle?.category ?? "—"} />
          </Section>

          {/* Location */}
          <Section title="Location">
            <Row label="Date de début" value={formatDate(booking.start_date)} />
            <Row label="Date de fin" value={formatDate(booking.end_date)} />
            <Row label="Nombre de jours" value={`${numDays} jour(s)`} />
            <Row
              label="Prix par jour"
              value={`${pricePerDay.toLocaleString("fr-FR")} MAD`}
            />
            <Row
              label="Prix total"
              value={`${Number(booking.total_price).toLocaleString("fr-FR")} MAD`}
            />
            <Row
              label="Caution"
              value={`${deposit.toLocaleString("fr-FR")} MAD`}
            />
          </Section>

          {/* Conditions */}
          <Section title="Conditions">
            <div className="space-y-2 text-sm text-gray-600">
              <p>
                Le locataire reconnaît avoir reçu le véhicule en bon état de
                fonctionnement et s'engage à le restituer dans le même état.
              </p>
              <p>
                Le locataire s'engage à utiliser le véhicule conformément au
                code de la route et à ne pas le sous-louer à un tiers.
              </p>
              <p>
                La caution sera restituée à la fin de la location, déduction
                faite des éventuels dommages ou frais supplémentaires.
              </p>
              <p>
                Le véhicule est couvert par une assurance responsabilité civile.
                Toute franchise reste à la charge du locataire en cas de
                sinistre responsable.
              </p>
            </div>
          </Section>

          {/* Signatures */}
          <div className="mt-12 grid grid-cols-2 gap-12">
            <div>
              <div className="mb-2 h-24 rounded border border-gray-300" />
              <p className="text-sm font-medium text-gray-700">Le loueur</p>
              <p className="mt-1 text-xs text-gray-500">
                Date : {formatDate(new Date().toISOString())}
              </p>
            </div>
            <div>
              <div className="mb-2 h-24 rounded border border-gray-300" />
              <p className="text-sm font-medium text-gray-700">Le locataire</p>
              <p className="mt-1 text-xs text-gray-500">
                Date : {formatDate(new Date().toISOString())}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mb-8">
      <h3 className="mb-3 text-sm font-bold uppercase tracking-wide text-gray-500">
        {title}
      </h3>
      <div className="space-y-1">{children}</div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between border-b border-gray-100 py-1.5 text-sm">
      <span className="text-gray-500">{label}</span>
      <span className="font-medium text-gray-900">{value}</span>
    </div>
  );
}