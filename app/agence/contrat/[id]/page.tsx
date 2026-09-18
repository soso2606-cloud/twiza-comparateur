"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";
import { Button } from "@/components/ui/button";
import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
  pdf,
} from "@react-pdf/renderer";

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

// ---------------------------------------------------------------------------
// Conditions de location (verso du contrat) — MODELE GENERIQUE.
// A faire relire par un juriste/contact basé au Maroc avant usage reel
// (mentionne d'ailleurs deja dans les notes du projet).
// ---------------------------------------------------------------------------
const RENTAL_TERMS: { title: string; body: string }[] = [
  {
    title: "1. État du véhicule et restitution",
    body: "Le locataire reconnaît avoir reçu le véhicule en bon état de fonctionnement et de propreté, avec le plein de carburant (sauf mention contraire sur l'état des lieux). Il s'engage à le restituer dans le même état, au même niveau de carburant, à la date et au lieu convenus. Tout retard non signalé à l'avance pourra être facturé au tarif journalier en vigueur.",
  },
  {
    title: "2. Utilisation du véhicule",
    body: "Le véhicule est destiné à un usage personnel et ne peut être ni sous-loué, ni prêté à un tiers non mentionné au contrat, ni utilisé pour du transport rémunéré de personnes ou de marchandises, ni pour participer à une compétition. Le locataire s'engage à respecter le code de la route en vigueur au Maroc.",
  },
  {
    title: "3. Conducteur",
    body: "Seule(s) la ou les personne(s) désignée(s) au contrat, titulaire(s) d'un permis de conduire valide, sont autorisées à conduire le véhicule. Le permis et la pièce d'identité (ou passeport) du conducteur ont été vérifiés par l'agence avant la remise du véhicule.",
  },
  {
    title: "4. Caution",
    body: "La caution indiquée au recto est conservée par l'agence pendant toute la durée de la location. Elle est restituée au locataire à la restitution du véhicule, déduction faite des éventuels dommages constatés, frais de carburant manquant, amendes non réglées ou autres frais prévus au présent contrat.",
  },
  {
    title: "5. Assurance et sinistres",
    body: "Le véhicule est couvert par une assurance responsabilité civile. En cas d'accident, quelle qu'en soit la nature, le locataire doit prévenir l'agence dans les plus brefs délais et établir un constat amiable. Une franchise, dont le montant est communiqué par l'agence, reste à la charge du locataire en cas de sinistre responsable ou en l'absence de tiers identifié.",
  },
  {
    title: "6. Amendes et infractions",
    body: "Toute amende, contravention ou frais lié à une infraction commise pendant la durée de la location est à la charge exclusive du locataire, y compris lorsqu'elle est notifiée après la restitution du véhicule.",
  },
  {
    title: "7. Annulation",
    body: "Toute annulation doit être signalée à l'agence dans les meilleurs délais. Les conditions d'annulation et de remboursement éventuel sont celles communiquées par l'agence au moment de la réservation.",
  },
  {
    title: "8. Litiges",
    body: "Le présent contrat est conclu directement entre le locataire et l'agence mentionnée au recto. Twiza Mobility agit uniquement en tant que plateforme de mise en relation et n'est partie à aucun litige relatif à l'exécution de la location.",
  },
];

const pdfStyles = StyleSheet.create({
  page: { padding: 40, fontSize: 10, fontFamily: "Helvetica" },
  h1: { fontSize: 18, marginBottom: 4, color: "#B67B57" },
  h2: { fontSize: 9, color: "#666", marginBottom: 20 },
  sectionTitle: {
    fontSize: 10,
    fontWeight: 700,
    marginTop: 16,
    marginBottom: 6,
    textTransform: "uppercase",
    color: "#666",
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    borderBottom: "1px solid #eee",
    paddingVertical: 4,
  },
  label: { color: "#666" },
  value: { fontWeight: 700 },
  termTitle: { fontSize: 10, fontWeight: 700, marginTop: 10, marginBottom: 3 },
  termBody: { fontSize: 9, color: "#444", lineHeight: 1.4 },
  signBox: { marginTop: 40, flexDirection: "row", justifyContent: "space-between" },
  signCell: { width: "45%" },
  signLine: { height: 60, borderBottom: "1px solid #999", marginBottom: 6 },
  footer: { marginTop: 24, fontSize: 8, color: "#999", textAlign: "center" },
});

function ContractPdf({
  booking,
  vehicle,
  agency,
  numDays,
  pricePerDay,
  deposit,
}: {
  booking: Booking;
  vehicle: Vehicle | null;
  agency: Agency | null;
  numDays: number;
  pricePerDay: number;
  deposit: number;
}) {
  const contractNumber = booking.id.slice(0, 8).toUpperCase();
  return (
    <Document>
      {/* Page 1 : recto */}
      <Page size="A4" style={pdfStyles.page}>
        <Text style={pdfStyles.h1}>{agency?.name ?? "Agence"}</Text>
        <Text style={pdfStyles.h2}>
          {agency?.city ?? ""}
          {agency?.phone ? `  \u00b7  T\u00e9l : ${agency.phone}` : ""}
        </Text>

        <Text style={{ fontSize: 14, textAlign: "center", marginBottom: 2 }}>
          Contrat de location de v\u00e9hicule
        </Text>
        <Text style={{ fontSize: 9, textAlign: "center", color: "#666", marginBottom: 10 }}>
          N\u00b0 {contractNumber}
        </Text>

        <Text style={pdfStyles.sectionTitle}>Locataire</Text>
        <View style={pdfStyles.row}>
          <Text style={pdfStyles.label}>Nom</Text>
          <Text style={pdfStyles.value}>{booking.customer_name}</Text>
        </View>
        <View style={pdfStyles.row}>
          <Text style={pdfStyles.label}>T\u00e9l\u00e9phone</Text>
          <Text style={pdfStyles.value}>{booking.customer_phone ?? "\u2014"}</Text>
        </View>
        <View style={pdfStyles.row}>
          <Text style={pdfStyles.label}>Email</Text>
          <Text style={pdfStyles.value}>{booking.customer_email ?? "\u2014"}</Text>
        </View>

        <Text style={pdfStyles.sectionTitle}>V\u00e9hicule</Text>
        <View style={pdfStyles.row}>
          <Text style={pdfStyles.label}>Marque / mod\u00e8le</Text>
          <Text style={pdfStyles.value}>
            {vehicle ? `${vehicle.brand} ${vehicle.model}` : "\u2014"}
          </Text>
        </View>
        <View style={pdfStyles.row}>
          <Text style={pdfStyles.label}>Ann\u00e9e</Text>
          <Text style={pdfStyles.value}>{vehicle?.year?.toString() ?? "\u2014"}</Text>
        </View>
        <View style={pdfStyles.row}>
          <Text style={pdfStyles.label}>Immatriculation</Text>
          <Text style={pdfStyles.value}>{vehicle?.plate ?? "\u2014"}</Text>
        </View>
        <View style={pdfStyles.row}>
          <Text style={pdfStyles.label}>Cat\u00e9gorie</Text>
          <Text style={pdfStyles.value}>{vehicle?.category ?? "\u2014"}</Text>
        </View>

        <Text style={pdfStyles.sectionTitle}>Location</Text>
        <View style={pdfStyles.row}>
          <Text style={pdfStyles.label}>Date de d\u00e9but</Text>
          <Text style={pdfStyles.value}>{formatDate(booking.start_date)}</Text>
        </View>
        <View style={pdfStyles.row}>
          <Text style={pdfStyles.label}>Date de fin</Text>
          <Text style={pdfStyles.value}>{formatDate(booking.end_date)}</Text>
        </View>
        <View style={pdfStyles.row}>
          <Text style={pdfStyles.label}>Nombre de jours</Text>
          <Text style={pdfStyles.value}>{numDays} jour(s)</Text>
        </View>
        <View style={pdfStyles.row}>
          <Text style={pdfStyles.label}>Prix par jour</Text>
          <Text style={pdfStyles.value}>{pricePerDay.toLocaleString("fr-FR")} MAD</Text>
        </View>
        <View style={pdfStyles.row}>
          <Text style={pdfStyles.label}>Prix total</Text>
          <Text style={pdfStyles.value}>
            {Number(booking.total_price).toLocaleString("fr-FR")} MAD
          </Text>
        </View>
        <View style={pdfStyles.row}>
          <Text style={pdfStyles.label}>Caution</Text>
          <Text style={pdfStyles.value}>{deposit.toLocaleString("fr-FR")} MAD</Text>
        </View>

        <View style={pdfStyles.signBox}>
          <View style={pdfStyles.signCell}>
            <View style={pdfStyles.signLine} />
            <Text>Le loueur (agence)</Text>
          </View>
          <View style={pdfStyles.signCell}>
            <View style={pdfStyles.signLine} />
            <Text>Le locataire</Text>
          </View>
        </View>

        <Text style={pdfStyles.footer}>
          Contrat \u00e9tabli via Twiza Mobility \u2014 plateforme de mise en relation. Voir conditions de location au verso.
        </Text>
      </Page>

      {/* Page 2 : verso - conditions de location */}
      <Page size="A4" style={pdfStyles.page}>
        <Text style={{ fontSize: 12, marginBottom: 10 }}>
          Conditions de location \u2014 contrat n\u00b0 {contractNumber}
        </Text>
        {RENTAL_TERMS.map((term) => (
          <View key={term.title} wrap={false}>
            <Text style={pdfStyles.termTitle}>{term.title}</Text>
            <Text style={pdfStyles.termBody}>{term.body}</Text>
          </View>
        ))}
      </Page>
    </Document>
  );
}

function InvoicePdf({
  booking,
  vehicle,
  agency,
  numDays,
  pricePerDay,
}: {
  booking: Booking;
  vehicle: Vehicle | null;
  agency: Agency | null;
  numDays: number;
  pricePerDay: number;
}) {
  const invoiceNumber = `TWZ-${booking.id.slice(0, 8).toUpperCase()}`;
  return (
    <Document>
      <Page size="A4" style={pdfStyles.page}>
        <Text style={pdfStyles.h1}>{agency?.name ?? "Agence"}</Text>
        <Text style={pdfStyles.h2}>
          {agency?.city ?? ""}
          {agency?.phone ? `  \u00b7  T\u00e9l : ${agency.phone}` : ""}
        </Text>

        <Text style={{ fontSize: 14, marginBottom: 2 }}>Facture</Text>
        <Text style={{ fontSize: 9, color: "#666", marginBottom: 16 }}>
          N\u00b0 {invoiceNumber}  \u00b7  {formatDate(new Date().toISOString())}
        </Text>

        <Text style={pdfStyles.sectionTitle}>Facture\u00e9 \u00e0</Text>
        <View style={pdfStyles.row}>
          <Text style={pdfStyles.label}>Client</Text>
          <Text style={pdfStyles.value}>{booking.customer_name}</Text>
        </View>

        <Text style={pdfStyles.sectionTitle}>D\u00e9tail</Text>
        <View style={pdfStyles.row}>
          <Text style={pdfStyles.label}>
            Location {vehicle ? `${vehicle.brand} ${vehicle.model}` : ""} \u00d7 {numDays} jour(s)
          </Text>
          <Text style={pdfStyles.value}>{pricePerDay.toLocaleString("fr-FR")} MAD / jour</Text>
        </View>

        <View style={[pdfStyles.row, { marginTop: 12, borderBottom: "none" }]}>
          <Text style={{ fontSize: 12 }}>Total \u00e0 payer</Text>
          <Text style={{ fontSize: 14, fontWeight: 700 }}>
            {Number(booking.total_price).toLocaleString("fr-FR")} MAD
          </Text>
        </View>

        <Text style={pdfStyles.footer}>
          Facture \u00e9mise par {agency?.name ?? "l'agence"} au titre de la location d\u00e9crite ci-dessus.
          Twiza Mobility agit en tant que plateforme de mise en relation.
        </Text>
      </Page>
    </Document>
  );
}

async function downloadPdf(doc: React.ReactElement, filename: string) {
  const blob = await pdf(doc).toBlob();
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export default function ContratPage() {
  const params = useParams();
  const id = params.id as string;
  const [booking, setBooking] = useState<Booking | null>(null);
  const [vehicle, setVehicle] = useState<Vehicle | null>(null);
  const [agency, setAgency] = useState<Agency | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [downloading, setDownloading] = useState<"contrat" | "facture" | null>(null);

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
  const contractNumber = booking.id.slice(0, 8).toUpperCase();

  async function handleDownloadContract() {
    setDownloading("contrat");
    await downloadPdf(
      <ContractPdf
        booking={booking!}
        vehicle={vehicle}
        agency={agency}
        numDays={numDays}
        pricePerDay={pricePerDay}
        deposit={deposit}
      />,
      `contrat-${contractNumber}.pdf`
    );
    setDownloading(null);
  }

  async function handleDownloadInvoice() {
    setDownloading("facture");
    await downloadPdf(
      <InvoicePdf
        booking={booking!}
        vehicle={vehicle}
        agency={agency}
        numDays={numDays}
        pricePerDay={pricePerDay}
      />,
      `facture-${contractNumber}.pdf`
    );
    setDownloading(null);
  }

  return (
    <div className="min-h-screen bg-white">
      <div className="mx-auto max-w-4xl px-6 py-8 print:px-0 print:py-0">
        <div className="mb-6 flex flex-wrap gap-3 print:hidden">
          <Button
            onClick={handleDownloadContract}
            disabled={downloading !== null}
            className="text-white"
            style={{ backgroundColor: "#B67B57" }}
          >
            {downloading === "contrat" ? "Génération…" : "Télécharger le contrat (PDF)"}
          </Button>
          <Button
            onClick={handleDownloadInvoice}
            disabled={downloading !== null}
            variant="outline"
          >
            {downloading === "facture" ? "Génération…" : "Télécharger la facture (PDF)"}
          </Button>
          <Button onClick={() => window.print()} variant="outline">
            Imprimer cette page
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
              N° {contractNumber}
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

          {/* Signatures recto */}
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

        {/* Verso : conditions de location, saut de page à l'impression */}
        <div className="mt-10 rounded-lg border border-gray-200 p-8 print:border-0 print:p-0 print:break-before-page">
          <h2 className="mb-1 text-center text-xl font-bold text-gray-900">
            Conditions de location
          </h2>
          <p className="mb-6 text-center text-xs text-gray-400">
            Verso du contrat n° {contractNumber}
          </p>
          <div className="space-y-5">
            {RENTAL_TERMS.map((term) => (
              <div key={term.title}>
                <h3 className="text-sm font-semibold text-gray-900">{term.title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-gray-600">{term.body}</p>
              </div>
            ))}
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
