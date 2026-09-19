"use client";

import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";

interface ListingRow {
  id: string;
  vehicle_id: string;
  vehicle_label: string;
  seller_agency_id: string;
  seller_agency_name: string;
  buyer_agency_id: string | null;
  buyer_agency_name: string | null;
  asking_price: number;
  sold_price: number | null;
  reason: string | null;
  status: "pending" | "available" | "sold" | "withdrawn" | "rejected";
  created_at: string;
  sold_at: string | null;
}

const COMMISSION_RATE = 0.15;

export function AdminMarketplaceTab() {
  const [rows, setRows] = useState<ListingRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    const { data, error } = await supabase.rpc("admin_marketplace_overview");
    if (error) {
      setError(error.message);
    } else {
      setRows((data as ListingRow[]) ?? []);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  async function handleReview(listingId: string, status: "available" | "rejected") {
    let reason: string | null = null;
    if (status === "rejected") {
      reason = window.prompt("Motif du refus (visible par l'agence vendeuse) :") || "";
      if (reason === "") return;
    }
    setBusy(listingId);
    const { error } = await supabase.rpc("admin_review_marketplace_listing", {
      p_listing_id: listingId,
      p_status: status,
      p_reason: reason,
    });
    setBusy(null);
    if (error) {
      alert("Erreur : " + error.message);
      return;
    }
    loadData();
  }

  if (loading) {
    return <div className="p-8 text-gray-500">Chargement...</div>;
  }

  if (error) {
    return <div className="p-8 text-red-400">Erreur : {error}</div>;
  }

  const pending = rows.filter((r) => r.status === "pending");
  const active = rows.filter((r) => r.status === "available");
  const sold = rows.filter((r) => r.status === "sold");
  const rejected = rows.filter((r) => r.status === "rejected");

  const totalCommission = sold.reduce(
    (sum, r) => sum + (r.sold_price ?? r.asking_price) * COMMISSION_RATE,
    0
  );

  return (
    <div className="space-y-8">
      <div>
        <h3 className="mb-3 text-sm font-semibold text-amber-300">
          En attente de validation ({pending.length})
        </h3>
        {pending.length === 0 ? (
          <div className="rounded-lg border border-amber-500/10 bg-[#0A0C16] p-6 text-center text-gray-500">
            Aucune annonce en attente.
          </div>
        ) : (
          <div className="space-y-2">
            {pending.map((r) => (
              <div
                key={r.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-amber-500/10 bg-[#0A0C16] p-4"
              >
                <div>
                  <p className="font-medium text-white">{r.vehicle_label}</p>
                  <p className="text-sm text-gray-400">
                    {r.seller_agency_name} &middot; {r.asking_price.toLocaleString("fr-FR")} MAD
                  </p>
                  {r.reason && <p className="text-xs text-gray-500">{r.reason}</p>}
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleReview(r.id, "available")}
                    disabled={busy === r.id}
                    className="text-xs px-3 py-1 rounded border border-green-600 text-green-300 hover:bg-green-500/10 disabled:opacity-40"
                  >
                    Valider
                  </button>
                  <button
                    onClick={() => handleReview(r.id, "rejected")}
                    disabled={busy === r.id}
                    className="text-xs px-3 py-1 rounded border border-red-600 text-red-300 hover:bg-red-500/10 disabled:opacity-40"
                  >
                    Refuser
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div>
        <h3 className="mb-3 text-sm font-semibold text-white">
          Annonces actives sur le réseau ({active.length})
        </h3>
        {active.length === 0 ? (
          <div className="rounded-lg border border-amber-500/10 bg-[#0A0C16] p-6 text-center text-gray-500">
            Aucune annonce active.
          </div>
        ) : (
          <div className="bg-[#0A0C16] rounded-lg border border-amber-500/10 overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-white/5 text-gray-400 text-left">
                <tr>
                  <th className="p-3">Véhicule</th>
                  <th className="p-3">Agence vendeuse</th>
                  <th className="p-3">Prix demandé</th>
                </tr>
              </thead>
              <tbody>
                {active.map((r) => (
                  <tr key={r.id} className="border-t border-amber-500/10">
                    <td className="p-3 text-white">{r.vehicle_label}</td>
                    <td className="p-3 text-gray-300">{r.seller_agency_name}</td>
                    <td className="p-3 text-gray-300">{r.asking_price.toLocaleString("fr-FR")} MAD</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div>
        <div className="mb-3 rounded-lg border border-amber-500/20 bg-amber-500/10 p-3 text-xs text-amber-300">
          Cette section contient des montants financiers &mdash; évitez de la laisser
          ouverte si quelqu'un peut voir votre écran.
        </div>
        <h3 className="mb-3 text-sm font-semibold text-white">
          Ventes conclues ({sold.length}) &middot; Commission totale à facturer :{" "}
          <span className="text-amber-400">{totalCommission.toLocaleString("fr-FR")} MAD</span>
        </h3>
        {sold.length === 0 ? (
          <div className="rounded-lg border border-amber-500/10 bg-[#0A0C16] p-6 text-center text-gray-500">
            Aucune vente conclue pour le moment.
          </div>
        ) : (
          <div className="bg-[#0A0C16] rounded-lg border border-amber-500/10 overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-white/5 text-gray-400 text-left">
                <tr>
                  <th className="p-3">Véhicule</th>
                  <th className="p-3">Vendeur</th>
                  <th className="p-3">Acheteur</th>
                  <th className="p-3">Prix de vente</th>
                  <th className="p-3">Commission (15%)</th>
                  <th className="p-3">Date</th>
                </tr>
              </thead>
              <tbody>
                {sold.map((r) => {
                  const price = r.sold_price ?? r.asking_price;
                  return (
                    <tr key={r.id} className="border-t border-amber-500/10">
                      <td className="p-3 text-white">{r.vehicle_label}</td>
                      <td className="p-3 text-gray-300">{r.seller_agency_name}</td>
                      <td className="p-3 text-gray-300">{r.buyer_agency_name ?? "—"}</td>
                      <td className="p-3 text-gray-300">{price.toLocaleString("fr-FR")} MAD</td>
                      <td className="p-3 font-medium text-amber-400">
                        {(price * COMMISSION_RATE).toLocaleString("fr-FR")} MAD
                      </td>
                      <td className="p-3 text-gray-400">
                        {r.sold_at ? new Date(r.sold_at).toLocaleDateString("fr-FR") : "—"}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {rejected.length > 0 && (
        <div>
          <h3 className="mb-3 text-sm font-semibold text-gray-400">
            Annonces refusées ({rejected.length})
          </h3>
          <div className="space-y-2">
            {rejected.map((r) => (
              <div
                key={r.id}
                className="rounded-lg border border-amber-500/10 bg-[#0A0C16] p-3 text-sm text-gray-500"
              >
                {r.vehicle_label} &middot; {r.seller_agency_name}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
