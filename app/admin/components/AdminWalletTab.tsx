"use client";

import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";

interface WalletRow {
  id: string;
  booking_id: string;
  agency_name: string;
  customer_name: string;
  total_amount: number;
  commission_amount: number;
  agency_amount: number;
  status: "en_attente" | "bloque" | "debloque" | "rembourse";
  confirmation_code: string;
  paid_at: string | null;
  released_at: string | null;
  refunded_at: string | null;
}

const STATUS_LABEL: Record<string, string> = {
  en_attente: "En attente",
  bloque: "Bloqué (en attente de remise)",
  debloque: "Débloqué (agence payée)",
  rembourse: "Remboursé",
};

const STATUS_COLOR: Record<string, string> = {
  en_attente: "bg-gray-500/20 text-gray-400",
  bloque: "bg-amber-500/20 text-amber-300",
  debloque: "bg-green-500/20 text-green-300",
  rembourse: "bg-red-500/20 text-red-300",
};

export function AdminWalletTab() {
  const [rows, setRows] = useState<WalletRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<"tous" | "bloque" | "debloque" | "rembourse">("tous");
  const [refunding, setRefunding] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    const { data, error } = await supabase.rpc("admin_wallet_overview");
    if (error) {
      setError(error.message);
    } else {
      setRows((data as WalletRow[]) ?? []);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  async function handleRefund(row: WalletRow) {
    const amountStr = window.prompt(
      `Montant total payé par le client : ${row.total_amount} MAD.\nMontant à lui rembourser (MAD) :`,
      String(row.total_amount)
    );
    if (amountStr === null) return;
    const amount = parseFloat(amountStr);
    if (isNaN(amount) || amount < 0) {
      alert("Montant invalide.");
      return;
    }
    const reason = window.prompt("Motif du remboursement (interne) :") || "No-show / demande client";

    setRefunding(row.id);
    const { error } = await supabase.rpc("admin_refund_no_show", {
      p_booking_id: row.booking_id,
      p_refund_amount_client: amount,
      p_reason: reason,
    });
    setRefunding(null);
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
    return (
      <div className="p-8 text-red-400">
        Erreur : {error}
        <br />
        <span className="text-sm text-gray-500">
          Vérifiez que le SQL du portefeuille (étapes 1 et 3) a bien été exécuté dans Supabase.
        </span>
      </div>
    );
  }

  const filtered = filter === "tous" ? rows : rows.filter((r) => r.status === filter);

  const totals = rows.reduce(
    (acc, r) => {
      if (r.status === "debloque") {
        acc.commissionEncaissee += r.commission_amount;
      }
      if (r.status === "bloque") {
        acc.enAttente += r.total_amount;
      }
      return acc;
    },
    { commissionEncaissee: 0, enAttente: 0 }
  );

  return (
    <div>
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-lg border border-amber-500/10 bg-[#0A0C16] p-4">
          <p className="text-xs text-gray-500">Commission Twiza encaissée</p>
          <p className="mt-1 text-2xl font-light text-amber-400">
            {totals.commissionEncaissee.toLocaleString("fr-FR")} MAD
          </p>
        </div>
        <div className="rounded-lg border border-amber-500/10 bg-[#0A0C16] p-4">
          <p className="text-xs text-gray-500">Montant actuellement bloqué (réservations en cours)</p>
          <p className="mt-1 text-2xl font-light text-white">
            {totals.enAttente.toLocaleString("fr-FR")} MAD
          </p>
        </div>
      </div>

      <div className="mb-4 rounded-lg border border-amber-500/20 bg-amber-500/10 p-3 text-xs text-amber-300">
        Cette section contient des montants financiers &mdash; évitez de la laisser
        ouverte si quelqu'un peut voir votre écran.
      </div>

      <div className="mb-4 flex gap-2 text-sm">
        <button
          onClick={() => setFilter("tous")}
          className={`rounded-full px-3 py-1 ${filter === "tous" ? "bg-amber-600 text-white" : "bg-white/10 text-gray-400"}`}
        >
          Tous ({rows.length})
        </button>
        <button
          onClick={() => setFilter("bloque")}
          className={`rounded-full px-3 py-1 ${filter === "bloque" ? "bg-amber-600 text-white" : "bg-amber-500/10 text-amber-300"}`}
        >
          Bloqués ({rows.filter((r) => r.status === "bloque").length})
        </button>
        <button
          onClick={() => setFilter("debloque")}
          className={`rounded-full px-3 py-1 ${filter === "debloque" ? "bg-green-600 text-white" : "bg-green-500/10 text-green-300"}`}
        >
          Débloqués ({rows.filter((r) => r.status === "debloque").length})
        </button>
        <button
          onClick={() => setFilter("rembourse")}
          className={`rounded-full px-3 py-1 ${filter === "rembourse" ? "bg-red-600 text-white" : "bg-red-500/10 text-red-300"}`}
        >
          Remboursés ({rows.filter((r) => r.status === "rembourse").length})
        </button>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-lg border border-amber-500/10 bg-[#0A0C16] p-6 text-center text-gray-500">
          Aucune transaction dans cette catégorie.
        </div>
      ) : (
        <div className="overflow-hidden rounded-lg border border-amber-500/10 bg-[#0A0C16]">
          <table className="w-full text-sm">
            <thead className="bg-white/5 text-left text-gray-400">
              <tr>
                <th className="p-3">Client</th>
                <th className="p-3">Agence</th>
                <th className="p-3">Total</th>
                <th className="p-3">Commission</th>
                <th className="p-3">Part agence</th>
                <th className="p-3">Statut</th>
                <th className="p-3">Code</th>
                <th className="p-3"></th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((r) => (
                <tr key={r.id} className="border-t border-amber-500/10">
                  <td className="p-3 text-white">{r.customer_name}</td>
                  <td className="p-3 text-gray-300">{r.agency_name}</td>
                  <td className="p-3 text-gray-300">{r.total_amount.toLocaleString("fr-FR")} MAD</td>
                  <td className="p-3 text-amber-400">{r.commission_amount.toLocaleString("fr-FR")} MAD</td>
                  <td className="p-3 text-gray-300">{r.agency_amount.toLocaleString("fr-FR")} MAD</td>
                  <td className="p-3">
                    <span className={`rounded-full px-2 py-0.5 text-xs ${STATUS_COLOR[r.status]}`}>
                      {STATUS_LABEL[r.status]}
                    </span>
                  </td>
                  <td className="p-3 font-mono text-xs text-gray-500">{r.confirmation_code}</td>
                  <td className="p-3">
                    {r.status !== "rembourse" && (
                      <button
                        onClick={() => handleRefund(r)}
                        disabled={refunding === r.id}
                        className="rounded border border-red-600 px-2 py-1 text-xs text-red-300 hover:bg-red-500/10 disabled:opacity-40"
                      >
                        Rembourser
                      </button>
                    )}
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
