"use client";

import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";

interface AdminBooking {
  id: string;
  agency_name: string;
  customer_name: string;
  customer_phone: string | null;
  customer_email: string | null;
  start_date: string;
  end_date: string;
  total_price: number;
  status: string;
  source: string;
}

const STATUS_LABEL: Record<string, string> = {
  pending: "En attente",
  confirmed: "Confirm\u00e9e",
  cancelled: "Annul\u00e9e",
};

const STATUS_COLOR: Record<string, string> = {
  pending: "bg-amber-100 text-amber-700",
  confirmed: "bg-green-100 text-green-700",
  cancelled: "bg-red-100 text-red-700",
};

const SOURCE_LABEL: Record<string, string> = {
  comparateur: "Comparateur Twiza",
  direct: "Client direct",
};

const COMMISSION_PER_DAY = 30;

function rentalDays(start: string, end: string): number {
  const ms = new Date(end).getTime() - new Date(start).getTime();
  return Math.max(1, Math.round(ms / 86400000));
}

function computeCommission(booking: AdminBooking): number {
  if (booking.source !== "comparateur") return 0;
  return rentalDays(booking.start_date, booking.end_date) * COMMISSION_PER_DAY;
}

export function AdminBookingsTab() {
  const [bookings, setBookings] = useState<AdminBooking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<"tous" | "pending" | "confirmed" | "cancelled">("tous");

  const loadBookings = useCallback(async () => {
    setLoading(true);
    setError(null);
    const { data, error } = await supabase.rpc("admin_all_bookings");
    if (error) {
      setError(error.message);
    } else {
      setBookings((data as AdminBooking[]) ?? []);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    loadBookings();
  }, [loadBookings]);

  if (loading) {
    return <div className="p-8 text-stone-500">Chargement...</div>;
  }

  if (error) {
    return (
      <div className="p-8 text-red-600">
        Erreur : {error}
        <br />
        <span className="text-sm text-stone-500">
          V&eacute;rifiez que votre compte est bien dans la table admin_users.
        </span>
      </div>
    );
  }

  const filtered = filter === "tous" ? bookings : bookings.filter((b) => b.status === filter);
  const counts = {
    pending: bookings.filter((b) => b.status === "pending").length,
    confirmed: bookings.filter((b) => b.status === "confirmed").length,
    cancelled: bookings.filter((b) => b.status === "cancelled").length,
  };
  const totalCommission = filtered
    .filter((b) => b.status === "confirmed")
    .reduce((sum, b) => sum + computeCommission(b), 0);

  const commissionByAgency = filtered
    .filter((b) => b.status === "confirmed")
    .reduce((acc: Record<string, number>, b) => {
      acc[b.agency_name] = (acc[b.agency_name] ?? 0) + computeCommission(b);
      return acc;
    }, {});

  const PENDING_THRESHOLD = 3;
  const pendingByAgency = bookings
    .filter((b) => b.status === "pending")
    .reduce((acc: Record<string, number>, b) => {
      acc[b.agency_name] = (acc[b.agency_name] ?? 0) + 1;
      return acc;
    }, {});
  const agenciesUnderReview = Object.entries(pendingByAgency).filter(
    ([, count]) => count >= PENDING_THRESHOLD
  );

  return (
    <div>
      {agenciesUnderReview.length > 0 && (
        <div className="mb-4 rounded-lg border border-red-300 bg-red-50 p-4">
          <h3 className="text-sm font-semibold text-red-800">
            &#9888; Agences en examen (3 r&eacute;servations en attente ou plus, non confirm&eacute;es)
          </h3>
          <div className="mt-2 space-y-1 text-sm text-red-700">
            {agenciesUnderReview.map(([agencyName, count]) => (
              <div key={agencyName}>
                {agencyName} &mdash; {count} en attente
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="mb-4 flex gap-2 text-sm">
        <button
          onClick={() => setFilter("tous")}
          className={`rounded-full px-3 py-1 ${filter === "tous" ? "bg-stone-800 text-white" : "bg-stone-100 text-stone-600"}`}
        >
          Toutes ({bookings.length})
        </button>
        <button
          onClick={() => setFilter("pending")}
          className={`rounded-full px-3 py-1 ${filter === "pending" ? "bg-amber-600 text-white" : "bg-amber-50 text-amber-700"}`}
        >
          En attente ({counts.pending})
        </button>
        <button
          onClick={() => setFilter("confirmed")}
          className={`rounded-full px-3 py-1 ${filter === "confirmed" ? "bg-green-600 text-white" : "bg-green-50 text-green-700"}`}
        >
          Confirm&eacute;es ({counts.confirmed})
        </button>
        <button
          onClick={() => setFilter("cancelled")}
          className={`rounded-full px-3 py-1 ${filter === "cancelled" ? "bg-red-600 text-white" : "bg-red-50 text-red-700"}`}
        >
          Annul&eacute;es ({counts.cancelled})
        </button>
      </div>

      {Object.keys(commissionByAgency).length > 0 && (
        <div className="mb-4 rounded-lg border border-stone-200 bg-white p-4">
          <h3 className="mb-2 text-sm font-semibold text-stone-700">
            Commission due par agence (r&eacute;servations confirm&eacute;es)
          </h3>
          <div className="space-y-1">
            {Object.entries(commissionByAgency)
              .sort((a, b) => b[1] - a[1])
              .map(([agencyName, amount]) => (
                <div key={agencyName} className="flex justify-between text-sm">
                  <span className="text-stone-600">{agencyName}</span>
                  <span className="font-medium text-stone-900">
                    {amount.toLocaleString("fr-FR")} MAD
                  </span>
                </div>
              ))}
            <div className="mt-2 flex justify-between border-t border-stone-200 pt-2 text-sm font-semibold">
              <span>Total</span>
              <span>{totalCommission.toLocaleString("fr-FR")} MAD</span>
            </div>
          </div>
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="rounded-lg border border-stone-200 bg-white p-6 text-center text-stone-500">
          Aucune r&eacute;servation dans cette cat&eacute;gorie.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-stone-200 bg-white">
          <table className="w-full text-sm">
            <thead className="bg-stone-50 text-left text-stone-600">
              <tr>
                <th className="p-3">Client</th>
                <th className="p-3">Agence</th>
                <th className="p-3">Du</th>
                <th className="p-3">Au</th>
                <th className="p-3">Prix</th>
                <th className="p-3">Commission</th>
                <th className="p-3">Origine</th>
                <th className="p-3">Statut</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((b) => (
                <tr key={b.id} className="border-t border-stone-100">
                  <td className="p-3">
                    <div className="font-medium text-stone-900">{b.customer_name}</div>
                    <div className="text-xs text-stone-400">
                      {b.customer_phone ?? ""}
                      {b.customer_email ? ` \u00b7 ${b.customer_email}` : ""}
                    </div>
                  </td>
                  <td className="p-3">{b.agency_name}</td>
                  <td className="p-3">{b.start_date}</td>
                  <td className="p-3">{b.end_date}</td>
                  <td className="p-3 font-medium">{Number(b.total_price).toLocaleString("fr-FR")} MAD</td>
                  <td className="p-3 font-medium text-[#A8552E]">
                    {b.status === "confirmed"
                      ? `${computeCommission(b).toLocaleString("fr-FR")} MAD`
                      : b.status === "pending"
                      ? "En attente"
                      : "-"}
                  </td>
                  <td className="p-3 text-xs text-stone-500">{SOURCE_LABEL[b.source] ?? b.source}</td>
                  <td className="p-3">
                    <span className={`rounded-full px-2 py-1 text-xs ${STATUS_COLOR[b.status] ?? "bg-stone-100"}`}>
                      {STATUS_LABEL[b.status] ?? b.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}