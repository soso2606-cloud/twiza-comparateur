"use client";

import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";

interface DocRow {
  agency_id: string;
  agency_name: string;
  verified: boolean;
  doc_id: string;
  doc_type: string;
  file_url: string;
  status: "pending" | "approved" | "rejected";
  reject_reason: string | null;
}

const DOC_LABELS: Record<string, string> = {
  rc: "Registre de commerce (RC)",
  ice: "ICE",
  statuts: "Statuts / auto-entrepreneur",
  cin_gerant: "CIN du g\u00e9rant",
  autorisation: "Autorisation d'exploitation",
  carte_grise: "Carte grise",
  rib: "RIB",
};

interface AgencyGroup {
  agencyId: string;
  agencyName: string;
  verified: boolean;
  docs: DocRow[];
}

export function AgencyVerificationTab() {
  const [rows, setRows] = useState<DocRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    const { data, error } = await supabase.rpc("admin_verification_overview");
    if (error) {
      setError(error.message);
    } else {
      setRows((data as DocRow[]) ?? []);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  async function handleReview(docId: string, status: "approved" | "rejected") {
    let reason: string | null = null;
    if (status === "rejected") {
      reason = window.prompt("Motif du refus (visible par l'agence) :") || "";
      if (reason === "") return;
    }
    setBusy(docId);
    const { error } = await supabase.rpc("admin_review_verification_doc", {
      p_doc_id: docId,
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

  async function handleToggleVerified(agencyId: string, current: boolean) {
    setBusy(agencyId);
    const { error } = await supabase.rpc("admin_set_agency_verified", {
      p_agency_id: agencyId,
      p_verified: !current,
    });
    setBusy(null);
    if (error) {
      alert("Erreur : " + error.message);
      return;
    }
    loadData();
  }

  async function handleView(path: string) {
    const { data, error } = await supabase.storage
      .from("agency-verification-docs")
      .createSignedUrl(path, 60);
    if (error || !data) {
      alert("Impossible d'ouvrir ce fichier.");
      return;
    }
    window.open(data.signedUrl, "_blank");
  }

  if (loading) {
    return <div className="p-8 text-gray-500">Chargement...</div>;
  }

  if (error) {
    return <div className="p-8 text-red-400">Erreur : {error}</div>;
  }

  const groups: AgencyGroup[] = [];
  for (const row of rows) {
    let group = groups.find((g) => g.agencyId === row.agency_id);
    if (!group) {
      group = {
        agencyId: row.agency_id,
        agencyName: row.agency_name,
        verified: row.verified,
        docs: [],
      };
      groups.push(group);
    }
    group.docs.push(row);
  }

  if (groups.length === 0) {
    return (
      <div className="rounded-lg border border-amber-500/10 bg-[#0A0C16] p-6 text-center text-gray-500">
        Aucune agence n'a encore envoy&eacute; de documents.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {groups.map((group) => {
        const approvedCount = group.docs.filter((d) => d.status === "approved").length;
        const allApproved = approvedCount === group.docs.length && group.docs.length > 0;

        return (
          <div key={group.agencyId} className="rounded-lg border border-amber-500/10 bg-[#0A0C16] p-4">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <span className="font-medium text-white">{group.agencyName}</span>
                {group.verified && (
                  <span className="px-2 py-0.5 rounded text-xs bg-green-500/20 text-green-300">
                    V&eacute;rifi&eacute;e
                  </span>
                )}
              </div>
              <button
                onClick={() => handleToggleVerified(group.agencyId, group.verified)}
                disabled={busy === group.agencyId || (!group.verified && !allApproved)}
                className={`text-xs px-3 py-1 rounded border disabled:opacity-40 ${
                  group.verified
                    ? "border-amber-500/20 text-gray-400 hover:bg-white/5"
                    : "border-green-600 text-green-300 hover:bg-green-500/10"
                }`}
              >
                {group.verified ? "Retirer le badge" : "Activer le badge"}
              </button>
            </div>

            <div className="space-y-2">
              {group.docs.map((doc) => (
                <div
                  key={doc.doc_id}
                  className="flex items-center justify-between gap-3 rounded border border-amber-500/10 bg-white/5 px-3 py-2"
                >
                  <div className="text-sm">
                    <span className="text-gray-300">{DOC_LABELS[doc.doc_type] ?? doc.doc_type}</span>
                    {doc.status === "approved" && (
                      <span className="ml-2 text-xs text-green-400">Valid&eacute;</span>
                    )}
                    {doc.status === "pending" && (
                      <span className="ml-2 text-xs text-amber-600">En attente</span>
                    )}
                    {doc.status === "rejected" && (
                      <span className="ml-2 text-xs text-red-400">
                        Refus&eacute;{doc.reject_reason ? ` : ${doc.reject_reason}` : ""}
                      </span>
                    )}
                  </div>
                  <div className="flex shrink-0 gap-2">
                    <button
                      onClick={() => handleView(doc.file_url)}
                      className="text-xs px-2 py-1 rounded border border-amber-500/20 hover:bg-[#0A0C16]"
                    >
                      Voir
                    </button>
                    <button
                      onClick={() => handleReview(doc.doc_id, "approved")}
                      disabled={busy === doc.doc_id || doc.status === "approved"}
                      className="text-xs px-2 py-1 rounded border border-green-600 text-green-300 hover:bg-green-500/10 disabled:opacity-40"
                    >
                      Valider
                    </button>
                    <button
                      onClick={() => handleReview(doc.doc_id, "rejected")}
                      disabled={busy === doc.doc_id || doc.status === "rejected"}
                      className="text-xs px-2 py-1 rounded border border-red-600 text-red-300 hover:bg-red-500/10 disabled:opacity-40"
                    >
                      Refuser
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
