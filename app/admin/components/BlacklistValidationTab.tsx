"use client";

import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";

interface PendingEntry {
  id: string;
  reporting_agency_id: string;
  reporting_agency_name: string;
  customer_name: string;
  customer_phone: string | null;
  reason: string;
  created_at: string;
}

export function BlacklistValidationTab() {
  const [entries, setEntries] = useState<PendingEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actingOn, setActingOn] = useState<string | null>(null);

  const loadEntries = useCallback(async () => {
    setLoading(true);
    setError(null);
    const { data, error } = await supabase.rpc("admin_pending_blacklist");
    if (error) {
      setError(error.message);
    } else {
      setEntries((data as PendingEntry[]) ?? []);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    loadEntries();
  }, [loadEntries]);

  async function handleReview(entryId: string, newStatus: "approved" | "rejected") {
    setActingOn(entryId);
    const { error } = await supabase.rpc("admin_review_blacklist", {
      entry_id: entryId,
      new_status: newStatus,
    });
    setActingOn(null);
    if (error) {
      alert("Erreur : " + error.message);
      return;
    }
    loadEntries();
  }

  if (loading) {
    return <div className="p-8 text-gray-500">Chargement des signalements...</div>;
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

  return (
    <div>
      <div className="mb-4 rounded-lg border border-amber-500/10 bg-[#0A0C16] p-4 text-sm text-gray-400">
        Chaque signalement d'une agence reste invisible pour le reste du
        r&eacute;seau tant qu'il n'est pas valid&eacute; ici. Approuvez uniquement les
        motifs r&eacute;els et document&eacute;s, pour &eacute;viter tout abus entre agences.
      </div>

      {entries.length === 0 ? (
        <div className="rounded-lg border border-amber-500/10 bg-[#0A0C16] p-6 text-center text-gray-500">
          Aucun signalement en attente.
        </div>
      ) : (
        <div className="space-y-3">
          {entries.map((entry) => (
            <div
              key={entry.id}
              className="rounded-lg border border-amber-500/10 bg-[#0A0C16] p-4"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="font-medium text-white">
                    {entry.customer_name}
                    {entry.customer_phone && (
                      <span className="ml-2 text-sm text-gray-500">
                        {entry.customer_phone}
                      </span>
                    )}
                  </div>
                  <div className="mt-1 text-sm text-gray-400">
                    Motif : {entry.reason}
                  </div>
                  <div className="mt-1 text-xs text-gray-500">
                    Signal&eacute; par {entry.reporting_agency_name} &middot;{" "}
                    {new Date(entry.created_at).toLocaleDateString("fr-FR")}
                  </div>
                </div>
                <div className="flex shrink-0 gap-2">
                  <button
                    onClick={() => handleReview(entry.id, "approved")}
                    disabled={actingOn === entry.id}
                    className="rounded border border-green-600 px-3 py-1 text-xs text-green-300 hover:bg-green-500/10 disabled:opacity-50"
                  >
                    Valider
                  </button>
                  <button
                    onClick={() => handleReview(entry.id, "rejected")}
                    disabled={actingOn === entry.id}
                    className="rounded border border-red-600 px-3 py-1 text-xs text-red-300 hover:bg-red-500/10 disabled:opacity-50"
                  >
                    Rejeter
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
