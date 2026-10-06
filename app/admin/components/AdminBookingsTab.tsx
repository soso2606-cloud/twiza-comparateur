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
  booking_fee_eur: number | null;
  status: string;
  source: string;
  no_show_status: "declared" | "approved" | "rejected" | null;
}

interface PendingNoShow {
  booking_id: string;
  agency_name: string;
  customer_name: string;
  start_date: string;
  no_show_declared_at: string;
}

const STATUS_LABEL: Record<string, string> = {
  pending: "En attente",
  confirmed: "Confirm\u00e9e",
  cancelled: "Annul\u00e9e",
};

const STATUS_COLOR: Record<string, string> = {
  pending: "bg-amber-500/20 text-amber-300",
  confirmed: "bg-green-500/20 text-green-300",
  cancelled: "bg-red-500/20 text-red-300",
};

const SOURCE_LABEL: Record<string, string> = {
  comparateur: "Comparateur Twiza",
  direct: "Client direct",
};

// Revenu reel de Twiza sur une reservation : les frais de reservation payes
// par le client via Stripe (en euros), stockes directement sur la
// reservation (booking_fee_eur). Twiza ne prend aucune commission sur le
// prix de la location (total_price, en MAD) : cet argent va entierement a
// l'agence, sans jamais transiter par Twiza.
function bookingRevenueEur(booking: AdminBooking): number {
  if (booking.source !== "comparateur") return 0;
  return booking.booking_fee_eur ?? 0;
}

export function AdminBookingsTab() {
  const [bookings, setBookings] = useState<AdminBooking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<"tous" | "pending" | "confirmed" | "cancelled">("tous");
  const [pendingNoShows, setPendingNoShows] = useState<PendingNoShow[]>([]);
  const [noShowBusy, setNoShowBusy] = useState<string | null>(null);
  const [noShowError, setNoShowError] = useState<string | null>(null);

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

  const loadPendingNoShows = useCallback(async () => {
    const { data } = await supabase.rpc("admin_pending_no_shows");
    setPendingNoShows((data as PendingNoShow[]) ?? []);
  }, []);

  useEffect(() => {
    loadBookings();
    loadPendingNoShows();
  }, [loadBookings, loadPendingNoShows]);

  async function approveNoShow(bookingId: string) {
    setNoShowBusy(bookingId);
    setNoShowError(null);
    const { error } = await supabase.rpc("admin_approve_no_show", { p_booking_id: bookingId });
    setNoShowBusy(null);
    if (error) {
      setNoShowError(error.message);
      return;
    }
    loadPendingNoShows();
    loadBookings();
  }

  async function rejectNoShow(bookingId: string) {
    setNoShowBusy(bookingId);
    setNoShowError(null);
    const { error } = await supabase.rpc("admin_reject_no_show", { p_booking_id: bookingId });
    setNoShowBusy(null);
    if (error) {
      setNoShowError(error.message);
      return;
    }
    loadPendingNoShows();
    loadBookings();
  }

  if (loading) {
    return <div className="p-8 text-gray-500">Chargement...</div>;
  }

  if (error) {
    return (
      <div className="p-8 text-red-400">
        Erreur : {error}
        <br />
        <span className="text-sm text-gray-500">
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
  const totalRevenue = filtered
    .filter((b) => b.status === "confirmed")
    .reduce((sum, b) => sum + bookingRevenueEur(b), 0);

  const revenueByAgency = filtered
    .filter((b) => b.status === "confirmed")
    .reduce((acc: Record<string, number>, b) => {
      acc[b.agency_name] = (acc[b.agency_name] ?? 0) + bookingRevenueEur(b);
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
      {pendingNoShows.length > 0 && (
        <div className="mb-4 rounded-lg border border-amber-500/30 bg-amber-500/10 p-4">
          <h3 className="mb-2 text-sm font-semibold text-amber-300">
            &#128203; D&eacute;clarations &quot;client non pr&eacute;sent&eacute;&quot; en attente
          </h3>
          {noShowError && <p className="mb-2 text-sm text-red-400">{noShowError}</p>}
          <div className="space-y-2">
            {pendingNoShows.map((n) => (
              <div
                key={n.booking_id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-md bg-black/20 p-2 text-sm"
              >
                <div>
                  <span className="font-medium text-white">{n.agency_name}</span>
                  <span className="text-gray-400"> &mdash; client {n.customer_name}, d&eacute;but pr&eacute;vu le {n.start_date}</span>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => approveNoShow(n.booking_id)}
                    disabled={noShowBusy === n.booking_id}
                    className="rounded-md bg-green-600/80 px-2 py-1 text-xs font-medium text-white hover:bg-green-600 disabled:opacity-50"
                  >
                    Valider (+7j offerts)
                  </button>
                  <button
                    onClick={() => rejectNoShow(n.booking_id)}
                    disabled={noShowBusy === n.booking_id}
                    className="rounded-md bg-red-600/80 px-2 py-1 text-xs font-medium text-white hover:bg-red-600 disabled:opacity-50"
                  >
                    Rejeter
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {agenciesUnderReview.length > 0 && (
        <div className="mb-4 rounded-lg border border-red-300 bg-red-500/10 p-4">
          <h3 className="text-sm font-semibold text-red-300">
            &#9888; Agences en examen (3 r&eacute;servations en attente ou plus, non confirm&eacute;es)
          </h3>
          <div className="mt-2 space-y-1 text-sm text-red-300">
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
          className={`rounded-full px-3 py-1 ${filter === "tous" ? "bg-amber-600 text-white" : "bg-white/10 text-gray-400"}`}
        >
          Toutes ({bookings.length})
        </button>
        <button
          onClick={() => setFilter("pending")}
          className={`rounded-full px-3 py-1 ${filter === "pending" ? "bg-amber-600 text-white" : "bg-amber-500/10 text-amber-300"}`}
        >
          En attente ({counts.pending})
        </button>
        <button
          onClick={() => setFilter("confirmed")}
          className={`rounded-full px-3 py-1 ${filter === "confirmed" ? "bg-green-600 text-white" : "bg-green-500/10 text-green-300"}`}
        >
          Confirm&eacute;es ({counts.confirmed})
        </button>
        <button
          onClick={() => setFilter("cancelled")}
          className={`rounded-full px-3 py-1 ${filter === "cancelled" ? "bg-red-600 text-white" : "bg-red-500/10 text-red-300"}`}
        >
          Annul&eacute;es ({counts.cancelled})
        </button>
      </div>

      {Object.keys(revenueByAgency).length > 0 && (
        <div className="mb-4 rounded-lg border border-amber-500/10 bg-[#0A0C16] p-4">
          <h3 className="mb-2 text-sm font-semibold text-gray-300">
            Revenu Twiza par agence (frais de r&eacute;servation, r&eacute;servations confirm&eacute;es)
          </h3>
          <p className="mb-2 text-xs text-gray-500">
            Ces frais sont pay&eacute;s par le client via Stripe, pas par l&apos;agence. Le prix de
            la location (colonne &laquo;&nbsp;Prix&nbsp;&raquo;) revient int&eacute;gralement &agrave;
            l&apos;agence et n&apos;est pas inclus ici.
          </p>
          <div className="space-y-1">
            {Object.entries(revenueByAgency)
              .sort((a, b) => b[1] - a[1])
              .map(([agencyName, amount]) => (
                <div key={agencyName} className="flex justify-between text-sm">
                  <span className="text-gray-400">{agencyName}</span>
                  <span className="font-medium text-white">
                    {amount.toLocaleString("fr-FR")} &euro;
                  </span>
                </div>
              ))}
            <div className="mt-2 flex justify-between border-t border-amber-500/10 pt-2 text-sm font-semibold">
              <span>Total</span>
              <span>{totalRevenue.toLocaleString("fr-FR")} &euro;</span>
            </div>
          </div>
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="rounded-lg border border-amber-500/10 bg-[#0A0C16] p-6 text-center text-gray-500">
          Aucune r&eacute;servation dans cette cat&eacute;gorie.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-amber-500/10 bg-[#0A0C16]">
          <table className="w-full text-sm">
            <thead className="bg-white/5 text-left text-gray-400">
              <tr>
                <th className="p-3">Client</th>
                <th className="p-3">Agence</th>
                <th className="p-3">Du</th>
                <th className="p-3">Au</th>
                <th className="p-3">Prix location (agence)</th>
                <th className="p-3">Revenu Twiza</th>
                <th className="p-3">Origine</th>
                <th className="p-3">Statut</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((b) => (
                <tr key={b.id} className="border-t border-amber-500/10">
                  <td className="p-3">
                    <div className="font-medium text-white">{b.customer_name}</div>
                    <div className="text-xs text-gray-500">
                      {b.customer_phone ?? ""}
                      {b.customer_email ? ` \u00b7 ${b.customer_email}` : ""}
                    </div>
                  </td>
                  <td className="p-3 text-gray-300">{b.agency_name}</td>
                  <td className="p-3 text-gray-300">{b.start_date}</td>
                  <td className="p-3 text-gray-300">{b.end_date}</td>
                  <td className="p-3 font-medium text-white">{Number(b.total_price).toLocaleString("fr-FR")} MAD</td>
                  <td className="p-3 font-medium text-[#A8552E]">
                    {b.status === "confirmed"
                      ? `${bookingRevenueEur(b).toLocaleString("fr-FR")} €`
                      : b.status === "pending"
                      ? "En attente"
                      : "-"}
                  </td>
                  <td className="p-3 text-xs text-gray-500">{SOURCE_LABEL[b.source] ?? b.source}</td>
                  <td className="p-3">
                    <span className={`rounded-full px-2 py-1 text-xs ${STATUS_COLOR[b.status] ?? "bg-white/10"}`}>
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
