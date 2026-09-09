"use client";

import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";

type DocType =
  | "rc"
  | "ice"
  | "statuts"
  | "cin_gerant"
  | "autorisation"
  | "carte_grise"
  | "rib";

interface VerificationDoc {
  id: string;
  doc_type: DocType;
  file_url: string;
  status: "pending" | "approved" | "rejected";
  reject_reason: string | null;
}

const DOC_LABELS: Record<DocType, string> = {
  rc: "Registre de commerce (RC)",
  ice: "Identifiant Commun de l'Entreprise (ICE)",
  statuts: "Statuts de la soci&eacute;t&eacute; / certificat auto-entrepreneur",
  cin_gerant: "CIN du g&eacute;rant",
  autorisation: "Autorisation d'exploitation location de v&eacute;hicules",
  carte_grise: "Carte grise d'un v&eacute;hicule de la flotte",
  rib: "Attestation RIB de la soci&eacute;t&eacute;",
};

const DOC_ORDER: DocType[] = [
  "rc",
  "ice",
  "statuts",
  "cin_gerant",
  "autorisation",
  "carte_grise",
  "rib",
];

export function VerificationTab({
  agencyId,
  verified,
}: {
  agencyId: string;
  verified: boolean;
}) {
  const [docs, setDocs] = useState<VerificationDoc[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploadingType, setUploadingType] = useState<DocType | null>(null);
  const [error, setError] = useState("");

  const loadDocs = useCallback(async () => {
    const { data } = await supabase
      .from("agency_verification_documents")
      .select("id, doc_type, file_url, status, reject_reason")
      .eq("agency_id", agencyId);
    setDocs((data as VerificationDoc[]) ?? []);
    setLoading(false);
  }, [agencyId]);

  useEffect(() => {
    loadDocs();
  }, [loadDocs]);

  async function handleUpload(docType: DocType, file: File) {
    setError("");
    setUploadingType(docType);

    const path = `${agencyId}/${docType}-${Date.now()}-${file.name}`;
    const { error: uploadError } = await supabase.storage
      .from("agency-verification-docs")
      .upload(path, file);

    if (uploadError) {
      setUploadingType(null);
      setError("&Eacute;chec de l'envoi du fichier. Merci de r&eacute;essayer.");
      return;
    }

    const { error: upsertError } = await supabase
      .from("agency_verification_documents")
      .upsert(
        {
          agency_id: agencyId,
          doc_type: docType,
          file_url: path,
          status: "pending",
          reject_reason: null,
        },
        { onConflict: "agency_id,doc_type" }
      );

    setUploadingType(null);

    if (upsertError) {
      setError("Fichier envoy&eacute;, mais &eacute;chec de l'enregistrement.");
      return;
    }

    loadDocs();
  }

  if (loading) {
    return <div className="p-4 text-sm text-stone-500">Chargement...</div>;
  }

  const approvedCount = docs.filter((d) => d.status === "approved").length;

  return (
    <div className="space-y-4">
      <div
        className={`rounded-lg border p-4 text-sm ${
          verified
            ? "border-green-200 bg-green-50 text-green-800"
            : "border-amber-200 bg-amber-50 text-amber-800"
        }`}
      >
        {verified ? (
          <>Votre agence est <strong>v&eacute;rifi&eacute;e</strong> &mdash; le badge est visible par les clients sur le comparateur.</>
        ) : (
          <>
            Envoyez vos documents ci-dessous pour obtenir le badge
            &laquo;&nbsp;agence v&eacute;rifi&eacute;e&nbsp;&raquo;. ({approvedCount}/{DOC_ORDER.length}{" "}
            document{approvedCount > 1 ? "s" : ""} valid&eacute;{approvedCount > 1 ? "s" : ""})
          </>
        )}
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <div className="space-y-3">
        {DOC_ORDER.map((docType) => {
          const doc = docs.find((d) => d.doc_type === docType);
          return (
            <div
              key={docType}
              className="flex items-center justify-between gap-4 rounded-lg border border-stone-200 bg-white p-4"
            >
              <div>
                <div
                  className="text-sm font-medium text-stone-900"
                  dangerouslySetInnerHTML={{ __html: DOC_LABELS[docType] }}
                />
                {doc ? (
                  <div className="mt-1 text-xs">
                    {doc.status === "approved" && (
                      <span className="text-green-600">&#10003; Valid&eacute;</span>
                    )}
                    {doc.status === "pending" && (
                      <span className="text-amber-600">En attente de validation</span>
                    )}
                    {doc.status === "rejected" && (
                      <span className="text-red-600">
                        Refus&eacute;{doc.reject_reason ? ` : ${doc.reject_reason}` : ""} &mdash; merci de renvoyer
                      </span>
                    )}
                  </div>
                ) : (
                  <div className="mt-1 text-xs text-stone-400">Aucun fichier envoy&eacute;</div>
                )}
              </div>

              <label className="shrink-0 cursor-pointer rounded border border-stone-300 px-3 py-1.5 text-xs hover:bg-stone-50">
                {uploadingType === docType
                  ? "Envoi..."
                  : doc
                  ? "Remplacer"
                  : "Choisir un fichier"}
                <input
                  type="file"
                  accept="application/pdf,image/*"
                  className="hidden"
                  disabled={uploadingType === docType}
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleUpload(docType, file);
                    e.target.value = "";
                  }}
                />
              </label>
            </div>
          );
        })}
      </div>
    </div>
  );
}
