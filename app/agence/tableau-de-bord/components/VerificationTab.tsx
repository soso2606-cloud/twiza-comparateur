"use client";

import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { useLanguage } from "@/lib/i18n/LanguageContext";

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

const DOC_ORDER: DocType[] = [
  "rc",
  "ice",
  "statuts",
  "cin_gerant",
  "autorisation",
  "carte_grise",
  "rib",
];

const DOC_LABEL_KEYS: Record<DocType, string> = {
  rc: "ag_verif_doc_rc",
  ice: "ag_verif_doc_ice",
  statuts: "ag_verif_doc_statuts",
  cin_gerant: "ag_verif_doc_cin",
  autorisation: "ag_verif_doc_autorisation",
  carte_grise: "ag_verif_doc_carte_grise",
  rib: "ag_verif_doc_rib",
};

export function VerificationTab({
  agencyId,
  verified,
}: {
  agencyId: string;
  verified: boolean;
}) {
  const { t } = useLanguage();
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
      setError(t("ag_docs_upload_fail"));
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
      setError(t("ag_docs_save_fail"));
      return;
    }

    loadDocs();
  }

  if (loading) {
    return <div className="p-4 text-sm text-stone-500">{t("ag_common_loading")}</div>;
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
          <>{t("ag_verif_is_verified")}</>
        ) : (
          <>
            {t("ag_verif_send_docs")} ({approvedCount}/{DOC_ORDER.length}{" "}
            {t("ag_verif_validated")})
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
                <div className="text-sm font-medium text-stone-900">
                  {t(DOC_LABEL_KEYS[docType])}
                </div>
                {doc ? (
                  <div className="mt-1 text-xs">
                    {doc.status === "approved" && (
                      <span className="text-green-600">&#10003; {t("ag_verif_status_approved")}</span>
                    )}
                    {doc.status === "pending" && (
                      <span className="text-amber-600">{t("ag_verif_status_pending")}</span>
                    )}
                    {doc.status === "rejected" && (
                      <span className="text-red-600">
                        {t("ag_verif_status_rejected")}{doc.reject_reason ? ` : ${doc.reject_reason}` : ""} &mdash; {t("ag_verif_please_resend")}
                      </span>
                    )}
                  </div>
                ) : (
                  <div className="mt-1 text-xs text-stone-400">{t("ag_verif_no_file")}</div>
                )}
              </div>

              <label className="shrink-0 cursor-pointer rounded border border-stone-300 px-3 py-1.5 text-xs hover:bg-stone-50">
                {uploadingType === docType
                  ? t("ag_common_sending")
                  : doc
                  ? t("ag_verif_replace")
                  : t("ag_verif_choose_file")}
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
