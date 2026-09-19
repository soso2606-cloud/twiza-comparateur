"use client";

import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { MaitreReplyPanel } from "./MaitreReplyPanel";

interface Ticket {
  id: string;
  reference: string;
  source: "client" | "agence";
  contact_name: string;
  contact_email: string | null;
  contact_phone: string | null;
  subject: string;
  message: string;
  status: "ouvert" | "en_cours" | "resolu";
  created_at: string;
  category?: string;
  admin_response?: string | null;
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

export function SupportTab() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<"tous" | "ouvert" | "en_cours" | "resolu">("tous");
  const [busy, setBusy] = useState<string | null>(null);
  const [openMaitre, setOpenMaitre] = useState<string | null>(null);

  const loadTickets = useCallback(async () => {
    setLoading(true);
    setError(null);
    const { data, error } = await supabase.rpc("admin_support_tickets");
    if (error) {
      setError(error.message);
    } else {
      setTickets((data as Ticket[]) ?? []);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    loadTickets();
  }, [loadTickets]);

  async function handleStatusChange(ticketId: string, status: string) {
    setBusy(ticketId);
    const { error } = await supabase.rpc("admin_update_ticket_status", {
      p_ticket_id: ticketId,
      p_status: status,
    });
    setBusy(null);
    if (error) {
      alert("Erreur : " + error.message);
      return;
    }
    loadTickets();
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
          Vérifiez que votre compte est bien dans la table admin_users.
        </span>
      </div>
    );
  }

  const filtered = filter === "tous" ? tickets : tickets.filter((t) => t.status === filter);
  const counts = {
    ouvert: tickets.filter((t) => t.status === "ouvert").length,
    en_cours: tickets.filter((t) => t.status === "en_cours").length,
    resolu: tickets.filter((t) => t.status === "resolu").length,
  };

  return (
    <div>
      <div className="mb-4 flex gap-2 text-sm">
        <button
          onClick={() => setFilter("tous")}
          className={`rounded-full px-3 py-1 ${filter === "tous" ? "bg-amber-600 text-white" : "bg-white/10 text-gray-400"}`}
        >
          Tous ({tickets.length})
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
          Résolus ({counts.resolu})
        </button>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-lg border border-amber-500/10 bg-[#0A0C16] p-6 text-center text-gray-500">
          Aucun ticket dans cette catégorie.
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((t) => (
            <div key={t.id} className="rounded-lg border border-amber-500/10 bg-[#0A0C16] p-4">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono text-gray-500">{t.reference}</span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs ${
                        t.source === "agence" ? "bg-purple-500/20 text-purple-300" : "bg-white/10 text-gray-400"
                      }`}
                    >
                      {t.source === "agence" ? "Agence" : "Client"}
                    </span>
                    <span className={`rounded-full px-2 py-0.5 text-xs ${STATUS_COLOR[t.status]}`}>
                      {STATUS_LABEL[t.status]}
                    </span>
                  </div>
                  <p className="mt-1 font-medium text-white">{t.subject}</p>
                  <p className="mt-1 text-sm text-gray-400">{t.message}</p>
                  <p className="mt-2 text-xs text-gray-500">
                    {t.contact_name}
                    {t.contact_email ? ` · ${t.contact_email}` : ""}
                    {t.contact_phone ? ` · ${t.contact_phone}` : ""}
                    {" · "}
                    {new Date(t.created_at).toLocaleDateString("fr-FR")}
                  </p>
                  {t.admin_response && (
                    <div className="mt-2 rounded border border-amber-500/10 bg-white/5 p-2 text-xs text-gray-400">
                      Réponse envoyée : {t.admin_response}
                    </div>
                  )}
                </div>
                <div className="flex shrink-0 gap-2">
                  {t.status !== "en_cours" && (
                    <button
                      onClick={() => handleStatusChange(t.id, "en_cours")}
                      disabled={busy === t.id}
                      className="rounded border border-blue-600 px-2 py-1 text-xs text-blue-300 hover:bg-blue-500/10 disabled:opacity-40"
                    >
                      Prendre en charge
                    </button>
                  )}
                  {t.status !== "resolu" && (
                    <button
                      onClick={() => handleStatusChange(t.id, "resolu")}
                      disabled={busy === t.id}
                      className="rounded border border-green-600 px-2 py-1 text-xs text-green-300 hover:bg-green-500/10 disabled:opacity-40"
                    >
                      Marquer résolu
                    </button>
                  )}
                  <button
                    onClick={() => setOpenMaitre(openMaitre === t.id ? null : t.id)}
                    className="rounded border border-amber-500/30 px-2 py-1 text-xs text-amber-300 hover:bg-amber-500/10"
                  >
                    {openMaitre === t.id ? "Fermer Maitre" : "Répondre avec Maitre"}
                  </button>
                </div>
              </div>

              {openMaitre === t.id && (
                <MaitreReplyPanel ticket={t} onSent={loadTickets} />
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
