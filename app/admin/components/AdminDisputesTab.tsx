"use client";

import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";

interface Dispute {
  id: string;
  reference: string;
  source: "client" | "agence";
  category: "double_reservation" | "avis_signale" | string;
  contact_name: string;
  contact_email: string | null;
  contact_phone: string | null;
  subject: string;
  message: string;
  status: "ouvert" | "en_cours" | "resolu";
  created_at: string;
}

const STATUS_LABEL: Record<string, string> = {
  ouvert: "Ouvert",
  en_cours: "En cours",
  resolu: "Résolu",
};

const STATUS_COLOR: Record<string, string> = {
  ouvert: "bg-amber-500/20 text-amber-300",
  en_cours: "bg-blue-500/20 text-blue-300",
  resolu: "bg-green-500/20 text-green-300",
};

const CATEGORY_LABEL: Record<string, string> = {
  double_reservation: "Réservation en litige",
  avis_signale: "Avis signalé",
};

export function AdminDisputesTab() {
  const [disputes, setDisputes] = useState<Dispute[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<"tous" | "ouvert" | "en_cours" | "resolu">("tous");
  const [busy, setBusy] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    const { data, error } = await supabase.rpc("admin_disputes_overview");
    if (error) {
      setError(error.message);
    } else {
      setDisputes((data as Dispute[]) ?? []);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  async function handleStatusChange(id: string, status: string) {
    setBusy(id);
    const { error } = await supabase.rpc("admin_update_ticket_status", {
      p_ticket_id: id,
      p_status: status,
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
    return (
      <div className="p-8 text-red-400">
        Erreur : {error}
        <br />
        <span className="text-sm text-gray-500">
          V&eacute;rifiez que la fonction admin_disputes_overview existe bien dans Supabase.
        </span>
      </div>
    );
  }

  const filtered = filter === "tous" ? disputes : disputes.filter((d) => d.status === filter);
  const counts = {
    ouvert: disputes.filter((d) => d.status === "ouvert").length,
    en_cours: disputes.filter((d) => d.status === "en_cours").length,
    resolu: disputes.filter((d) => d.status === "resolu").length,
  };

  return (
    <div>
      <div className="mb-4 flex gap-2 text-sm">
        <button
          onClick={() => setFilter("tous")}
          className={`rounded-full px-3 py-1 ${filter === "tous" ? "bg-amber-600 text-white" : "bg-white/10 text-gray-400"}`}
        >
          Tous ({disputes.length})
        </button>
        <button
          onClick={() => setFilter("ouvert")}
          className={`rounded-full px-3 py-1 ${filter === "ouvert" ? "bg-amber-600 text-white" : "bg-amber-500/10 text-amber-300"}`}
        >
          Ouverts ({counts.ouvert})
        </button>
        <button
          onClick={() => setFilter("en_cours")}
          className={`rounded-full px-3 py-1 ${filter === "en_cours" ? "bg-blue-600 text-white" : "bg-blue-500/10 text-blue-300"}`}
        >
          En cours ({counts.en_cours})
        </button>
        <button
          onClick={() => setFilter("resolu")}
          className={`rounded-full px-3 py-1 ${filter === "resolu" ? "bg-green-600 text-white" : "bg-green-500/10 text-green-300"}`}
        >
          R&eacute;solus ({counts.resolu})
        </button>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-lg border border-amber-500/10 bg-[#0A0C16] p-6 text-center text-gray-500">
          Aucun litige dans cette cat&eacute;gorie.
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((d) => (
            <div key={d.id} className="rounded-lg border border-amber-500/10 bg-[#0A0C16] p-4">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono text-gray-500">{d.reference}</span>
                    <span className="rounded-full px-2 py-0.5 text-xs bg-red-500/20 text-red-300">
                      {CATEGORY_LABEL[d.category] ?? d.category}
                    </span>
                    <span className={`rounded-full px-2 py-0.5 text-xs ${STATUS_COLOR[d.status]}`}>
                      {STATUS_LABEL[d.status]}
                    </span>
                  </div>
                  <p className="mt-1 font-medium text-white">{d.subject}</p>
                  <p className="mt-1 text-sm text-gray-400">{d.message}</p>
                  <p className="mt-2 text-xs text-gray-500">
                    {d.contact_name}
                    {d.contact_phone ? ` · ${d.contact_phone}` : ""}
                    {" · "}
                    {new Date(d.created_at).toLocaleDateString("fr-FR")}
                  </p>
                </div>
                <div className="flex shrink-0 gap-2">
                  {d.status !== "en_cours" && (
                    <button
                      onClick={() => handleStatusChange(d.id, "en_cours")}
                      disabled={busy === d.id}
                      className="rounded border border-blue-600 px-2 py-1 text-xs text-blue-300 hover:bg-blue-500/10 disabled:opacity-40"
                    >
                      Prendre en charge
                    </button>
                  )}
                  {d.status !== "resolu" && (
                    <button
                      onClick={() => handleStatusChange(d.id, "resolu")}
                      disabled={busy === d.id}
                      className="rounded border border-green-600 px-2 py-1 text-xs text-green-300 hover:bg-green-500/10 disabled:opacity-40"
                    >
                      Marquer r&eacute;solu
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
