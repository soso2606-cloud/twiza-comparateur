"use client";

import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";

interface DraftRow {
  id: string;
  ticket_id: string;
  ticket_reference: string;
  ticket_subject: string;
  draft_text: string;
  final_text: string | null;
  sent: boolean;
  sent_at: string | null;
  created_at: string;
}

export function AdminMaitreJournalTab() {
  const [rows, setRows] = useState<DraftRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<"tous" | "envoyes" | "non_envoyes">("tous");

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    const { data, error } = await supabase.rpc("admin_list_ai_drafts");
    if (error) {
      setError(error.message);
    } else {
      setRows((data as DraftRow[]) ?? []);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  if (loading) {
    return <div className="p-8 text-gray-500">Chargement...</div>;
  }

  if (error) {
    return (
      <div className="p-8 text-red-400">
        Erreur : {error}
        <br />
        <span className="text-sm text-gray-500">
          Vérifiez que la fonction admin_list_ai_drafts existe bien dans Supabase.
        </span>
      </div>
    );
  }

  const filtered =
    filter === "tous" ? rows : rows.filter((r) => (filter === "envoyes" ? r.sent : !r.sent));

  return (
    <div>
      <div className="mb-4 rounded-lg border border-amber-500/10 bg-[#0A0C16] p-3 text-xs text-gray-400">
        Journal complet des suggestions générées par Maitre, envoyées ou non
        &mdash; garde une trace de chaque réponse préparée par l'assistant IA.
      </div>

      <div className="mb-4 flex gap-2 text-sm">
        <button
          onClick={() => setFilter("tous")}
          className={`rounded-full px-3 py-1 ${filter === "tous" ? "bg-amber-600 text-white" : "bg-white/10 text-gray-400"}`}
        >
          Toutes ({rows.length})
        </button>
        <button
          onClick={() => setFilter("envoyes")}
          className={`rounded-full px-3 py-1 ${filter === "envoyes" ? "bg-green-600 text-white" : "bg-green-500/10 text-green-300"}`}
        >
          Envoyées ({rows.filter((r) => r.sent).length})
        </button>
        <button
          onClick={() => setFilter("non_envoyes")}
          className={`rounded-full px-3 py-1 ${filter === "non_envoyes" ? "bg-gray-600 text-white" : "bg-white/10 text-gray-400"}`}
        >
          Non envoyées ({rows.filter((r) => !r.sent).length})
        </button>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-lg border border-amber-500/10 bg-[#0A0C16] p-6 text-center text-gray-500">
          Aucune suggestion générée pour le moment.
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((r) => (
            <div key={r.id} className="rounded-lg border border-amber-500/10 bg-[#0A0C16] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono text-gray-500">{r.ticket_reference}</span>
                  <span className="text-sm font-medium text-white">{r.ticket_subject}</span>
                </div>
                <span
                  className={`rounded-full px-2 py-0.5 text-xs ${
                    r.sent ? "bg-green-500/20 text-green-300" : "bg-gray-500/20 text-gray-400"
                  }`}
                >
                  {r.sent ? "Envoyée" : "Non envoyée"}
                </span>
              </div>

              <div className="mt-2 rounded border border-amber-500/10 bg-white/5 p-2 text-sm text-gray-300">
                <p className="mb-1 text-xs text-gray-500">Suggestion générée :</p>
                {r.draft_text}
              </div>

              {r.sent && r.final_text && r.final_text !== r.draft_text && (
                <div className="mt-2 rounded border border-amber-500/10 bg-white/5 p-2 text-sm text-gray-300">
                  <p className="mb-1 text-xs text-gray-500">Texte réellement envoyé (modifié) :</p>
                  {r.final_text}
                </div>
              )}

              <p className="mt-2 text-xs text-gray-500">
                Générée le {new Date(r.created_at).toLocaleDateString("fr-FR")}
                {r.sent_at ? ` · Envoyée le ${new Date(r.sent_at).toLocaleDateString("fr-FR")}` : ""}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
