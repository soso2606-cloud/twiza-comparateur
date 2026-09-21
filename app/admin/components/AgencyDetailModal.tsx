"use client";

import { useEffect, useState } from "react";
import { X, Car, Calendar, FileText, ShieldCheck, Star, ExternalLink } from "lucide-react";
import { supabase } from "@/lib/supabaseClient";

type Vehicle = {
  id: string;
  brand: string;
  model: string;
  year: number | null;
  plate: string | null;
  status: string;
  price_per_day: number;
  category: string | null;
};

type Booking = {
  id: string;
  customer_name: string;
  customer_phone: string;
  start_date: string;
  end_date: string;
  total_price: number | null;
  status: string;
  source: string;
  created_at: string;
};

type Invoice = {
  id: string;
  period_month: string;
  subscription_amount: number;
  commission_amount: number;
  total_amount: number;
  status: string;
  due_date: string | null;
  paid_at: string | null;
};

type VerificationDoc = {
  id: string;
  doc_type: string;
  status: string;
  reject_reason: string | null;
  created_at: string;
};

type AgencyDocument = {
  id: string;
  name: string;
  category: string;
  file_url: string;
  created_at: string;
};

type Detail = {
  agency: {
    id: string;
    name: string;
    city: string;
    phone: string | null;
    email: string | null;
    address: string | null;
    status: string;
    verified: boolean;
    verified_at: string | null;
    created_at: string;
  };
  access: { locked: boolean; cancelled: boolean; amount_due: number };
  vehicles_count: number;
  vehicles: Vehicle[];
  bookings: Booking[];
  invoices: Invoice[];
  verification_docs: VerificationDoc[];
  documents: AgencyDocument[];
  reviews_summary: { count: number; avg_rating: number };
};

export function AgencyDetailModal({
  agencyId,
  onClose,
}: {
  agencyId: string;
  onClose: () => void;
}) {
  const [detail, setDetail] = useState<Detail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [signedUrls, setSignedUrls] = useState<Record<string, string>>({});

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      setError("");
      const { data, error } = await supabase.rpc("admin_agency_detail", {
        p_agency_id: agencyId,
      });
      if (cancelled) return;
      if (error) {
        setError(error.message);
      } else {
        setDetail(data as Detail);
      }
      setLoading(false);
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [agencyId]);

  async function openDocument(fileUrl: string) {
    if (signedUrls[fileUrl]) {
      window.open(signedUrls[fileUrl], "_blank");
      return;
    }
    const marker = "/agency-documents/";
    const idx = fileUrl.indexOf(marker);
    const path = idx === -1 ? fileUrl : fileUrl.slice(idx + marker.length);
    const { data } = await supabase.storage.from("agency-documents").createSignedUrl(path, 300);
    if (data?.signedUrl) {
      setSignedUrls((prev) => ({ ...prev, [fileUrl]: data.signedUrl }));
      window.open(data.signedUrl, "_blank");
    }
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-start justify-center overflow-y-auto bg-black/70 p-4 pt-10">
      <div className="w-full max-w-3xl rounded-xl border border-amber-500/20 bg-[#0A0C16] shadow-2xl">
        <div className="sticky top-0 flex items-center justify-between border-b border-amber-500/10 bg-[#0A0C16] px-6 py-4">
          <h2 className="text-lg font-medium text-white">
            {detail?.agency.name ?? "Détail agence"}
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-white">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="max-h-[75vh] overflow-y-auto p-6">
          {loading && <div className="text-gray-500">Chargement...</div>}
          {error && <div className="text-red-400">Erreur : {error}</div>}

          {detail && (
            <div className="space-y-8">
              {/* Fiche générale */}
              <div className="grid grid-cols-2 gap-4 rounded-lg border border-amber-500/10 bg-white/5 p-4 md:grid-cols-4">
                <Info label="Ville" value={detail.agency.city} />
                <Info label="Téléphone" value={detail.agency.phone ?? "—"} />
                <Info label="Email" value={detail.agency.email ?? "—"} />
                <Info
                  label="Statut"
                  value={
                    detail.access.locked
                      ? "Bloquée (impayé)"
                      : detail.access.cancelled
                      ? "Résiliée"
                      : detail.agency.status
                  }
                />
                <Info label="Vérifiée" value={detail.agency.verified ? "Oui" : "Non"} />
                <Info label="Véhicules" value={String(detail.vehicles_count)} />
                <Info
                  label="Avis"
                  value={
                    detail.reviews_summary.count > 0
                      ? `${detail.reviews_summary.avg_rating}/5 (${detail.reviews_summary.count})`
                      : "Aucun avis"
                  }
                />
                <Info
                  label="Montant dû"
                  value={`${detail.access.amount_due.toFixed(2)} MAD`}
                />
              </div>

              {/* Véhicules */}
              <Section icon={Car} title={`Véhicules (${detail.vehicles.length})`}>
                {detail.vehicles.length === 0 ? (
                  <EmptyRow label="Aucun véhicule." />
                ) : (
                  <Table
                    headers={["Véhicule", "Année", "Plaque", "Prix/jour", "Statut"]}
                    rows={detail.vehicles.map((v) => [
                      `${v.brand} ${v.model}`,
                      v.year ?? "—",
                      v.plate ?? "—",
                      `${v.price_per_day} MAD`,
                      v.status,
                    ])}
                  />
                )}
              </Section>

              {/* Réservations */}
              <Section icon={Calendar} title={`Réservations récentes (${detail.bookings.length})`}>
                {detail.bookings.length === 0 ? (
                  <EmptyRow label="Aucune réservation." />
                ) : (
                  <Table
                    headers={["Client", "Période", "Montant", "Statut"]}
                    rows={detail.bookings.map((b) => [
                      b.customer_name,
                      `${b.start_date} → ${b.end_date}`,
                      b.total_price ? `${b.total_price} MAD` : "—",
                      b.status,
                    ])}
                  />
                )}
              </Section>

              {/* Facturation */}
              <Section icon={FileText} title={`Facturation (${detail.invoices.length})`}>
                {detail.invoices.length === 0 ? (
                  <EmptyRow label="Aucune facture." />
                ) : (
                  <Table
                    headers={["Période", "Abonnement", "Commission", "Total", "Statut"]}
                    rows={detail.invoices.map((inv) => [
                      inv.period_month,
                      `${inv.subscription_amount} MAD`,
                      `${inv.commission_amount} MAD`,
                      `${inv.total_amount} MAD`,
                      inv.status,
                    ])}
                  />
                )}
              </Section>

              {/* Vérification */}
              <Section icon={ShieldCheck} title="Documents de vérification">
                {detail.verification_docs.length === 0 ? (
                  <EmptyRow label="Aucun document soumis." />
                ) : (
                  <Table
                    headers={["Type", "Statut", "Date"]}
                    rows={detail.verification_docs.map((d) => [
                      d.doc_type,
                      d.status,
                      new Date(d.created_at).toLocaleDateString("fr-FR"),
                    ])}
                  />
                )}
              </Section>

              {/* Documents agence */}
              <Section icon={FileText} title="Documents de l'agence">
                {detail.documents.length === 0 ? (
                  <EmptyRow label="Aucun document." />
                ) : (
                  <div className="space-y-1">
                    {detail.documents.map((d) => (
                      <button
                        key={d.id}
                        onClick={() => openDocument(d.file_url)}
                        className="flex w-full items-center justify-between rounded px-3 py-2 text-left text-sm hover:bg-white/5"
                      >
                        <span className="text-white">{d.name}</span>
                        <span className="flex items-center gap-1 text-xs text-amber-400">
                          {d.category} <ExternalLink className="h-3 w-3" />
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </Section>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-xs text-gray-500">{label}</div>
      <div className="text-sm text-white">{value}</div>
    </div>
  );
}

function Section({
  icon: Icon,
  title,
  children,
}: {
  icon: typeof Car;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <h3 className="mb-2 flex items-center gap-2 text-sm font-semibold text-white">
        <Icon className="h-4 w-4 text-amber-400" /> {title}
      </h3>
      {children}
    </div>
  );
}

function EmptyRow({ label }: { label: string }) {
  return (
    <div className="rounded-lg border border-amber-500/10 bg-white/5 p-4 text-center text-sm text-gray-500">
      {label}
    </div>
  );
}

function Table({
  headers,
  rows,
}: {
  headers: string[];
  rows: (string | number)[][];
}) {
  return (
    <div className="overflow-hidden rounded-lg border border-amber-500/10">
      <table className="w-full text-sm">
        <thead className="bg-white/5 text-left text-gray-400">
          <tr>
            {headers.map((h) => (
              <th key={h} className="p-2.5">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i} className="border-t border-amber-500/10">
              {row.map((cell, j) => (
                <td key={j} className="p-2.5 text-gray-300">
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
