"use client";

import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";

interface ReviewRow {
  id: string;
  agency_id: string;
  agency_name: string;
  customer_name: string;
  rating: number;
  comment: string | null;
  status: "pending" | "approved" | "rejected";
  reject_reason: string | null;
  admin_reply: string | null;
  created_at: string;
}

interface AiCheck {
  verdict: "ok" | "a_verifier";
  reason: string;
}

export function AdminReviewsTab() {
  const [rows, setRows] = useState<ReviewRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [aiChecks, setAiChecks] = useState<Record<string, AiCheck>>({});
  const [checking, setChecking] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    const { data, error } = await supabase.rpc("admin_reviews_overview");
    if (error) {
      setError(error.message);
    } else {
      setRows((data as ReviewRow[]) ?? []);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  async function handleReview(reviewId: string, status: "approved" | "rejected") {
    let reason: string | null = null;
    if (status === "rejected") {
      reason = window.prompt("Motif du refus (interne, pas montré au client) :") || "";
      if (reason === "") return;
    }
    setBusy(reviewId);
    const { error } = await supabase.rpc("admin_review_review", {
      p_review_id: reviewId,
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

  async function handleDelete(reviewId: string) {
    if (!confirm("Supprimer définitivement cet avis ?")) return;
    setBusy(reviewId);
    const { error } = await supabase.rpc("admin_delete_review", { p_review_id: reviewId });
    setBusy(null);
    if (error) {
      alert("Erreur : " + error.message);
      return;
    }
    loadData();
  }

  async function handleAiCheck(review: ReviewRow) {
    setChecking(review.id);
    try {
      const res = await fetch("/api/maitre/avis-check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ comment: review.comment, rating: review.rating }),
      });
      const data = await res.json();
      if (!res.ok) {
        alert(data.error || "Maitre n'a pas pu analyser cet avis.");
        setChecking(null);
        return;
      }
      setAiChecks((prev) => ({ ...prev, [review.id]: { verdict: data.verdict, reason: data.reason } }));
      await supabase.rpc("admin_log_review_ai_check", {
        p_review_id: review.id,
        p_verdict: data.verdict,
        p_reason: data.reason,
      });
    } catch {
      alert("Maitre est injoignable pour le moment.");
    }
    setChecking(null);
  }

  async function handleReply(reviewId: string, currentReply: string | null) {
    const reply = window.prompt("Réponse publique à cet avis :", currentReply ?? "");
    if (reply === null) return;
    setBusy(reviewId);
    const { error } = await supabase.rpc("admin_reply_review", {
      p_review_id: reviewId,
      p_reply: reply,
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
  const approved = rows.filter((r) => r.status === "approved");
  const rejected = rows.filter((r) => r.status === "rejected");

  function ReviewCard({ r, showActions }: { r: ReviewRow; showActions: "pending" | "approved" }) {
    const check = aiChecks[r.id];
    return (
      <div className="rounded-lg border border-amber-500/10 bg-[#0A0C16] p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="font-medium text-white">{r.customer_name}</p>
            <p className="text-xs text-gray-500">{r.agency_name}</p>
          </div>
          <p className="text-[#E3A93A]">
            {"★".repeat(r.rating)}
            {"☆".repeat(5 - r.rating)}
          </p>
        </div>
        {r.comment && <p className="mt-2 text-sm text-gray-300">{r.comment}</p>}
        {r.admin_reply && (
          <div className="mt-2 rounded border border-amber-500/10 bg-white/5 p-2 text-xs text-gray-400">
            Réponse Twiza : {r.admin_reply}
          </div>
        )}
        {check && (
          <div
            className={`mt-2 rounded border p-2 text-xs ${
              check.verdict === "ok"
                ? "border-green-600/30 bg-green-500/10 text-green-300"
                : "border-red-600/30 bg-red-500/10 text-red-300"
            }`}
          >
            {check.verdict === "ok" ? "Maitre : rien à signaler" : "Maitre : à vérifier"}
            {check.reason ? ` — ${check.reason}` : ""}
          </div>
        )}
        <div className="mt-3 flex gap-2">
          {showActions === "pending" && (
            <>
              <button
                onClick={() => handleAiCheck(r)}
                disabled={checking === r.id}
                className="text-xs px-3 py-1 rounded border border-amber-500/30 text-amber-300 hover:bg-amber-500/10 disabled:opacity-40"
              >
                {checking === r.id ? "Analyse..." : "Analyser avec Maitre"}
              </button>
              <button
                onClick={() => handleReview(r.id, "approved")}
                disabled={busy === r.id}
                className="text-xs px-3 py-1 rounded border border-green-600 text-green-300 hover:bg-green-500/10 disabled:opacity-40"
              >
                Publier
              </button>
              <button
                onClick={() => handleReview(r.id, "rejected")}
                disabled={busy === r.id}
                className="text-xs px-3 py-1 rounded border border-red-600 text-red-300 hover:bg-red-500/10 disabled:opacity-40"
              >
                Refuser
              </button>
            </>
          )}
          {showActions === "approved" && (
            <>
              <button
                onClick={() => handleReply(r.id, r.admin_reply)}
                disabled={busy === r.id}
                className="text-xs px-3 py-1 rounded border border-amber-500/20 text-amber-300 hover:bg-white/5 disabled:opacity-40"
              >
                {r.admin_reply ? "Modifier la réponse" : "Répondre"}
              </button>
              <button
                onClick={() => handleDelete(r.id)}
                disabled={busy === r.id}
                className="text-xs px-3 py-1 rounded border border-red-600 text-red-300 hover:bg-red-500/10 disabled:opacity-40"
              >
                Supprimer
              </button>
            </>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h3 className="mb-3 text-sm font-semibold text-amber-300">
          En attente de publication ({pending.length})
        </h3>
        {pending.length === 0 ? (
          <div className="rounded-lg border border-amber-500/10 bg-[#0A0C16] p-6 text-center text-gray-500">
            Aucun avis en attente.
          </div>
        ) : (
          <div className="space-y-3">
            {pending.map((r) => (
              <ReviewCard key={r.id} r={r} showActions="pending" />
            ))}
          </div>
        )}
      </div>

      <div>
        <h3 className="mb-3 text-sm font-semibold text-white">
          Avis publiés ({approved.length})
        </h3>
        {approved.length === 0 ? (
          <div className="rounded-lg border border-amber-500/10 bg-[#0A0C16] p-6 text-center text-gray-500">
            Aucun avis publié pour le moment.
          </div>
        ) : (
          <div className="space-y-3">
            {approved.map((r) => (
              <ReviewCard key={r.id} r={r} showActions="approved" />
            ))}
          </div>
        )}
      </div>

      {rejected.length > 0 && (
        <div>
          <h3 className="mb-3 text-sm font-semibold text-gray-400">
            Avis refusés ({rejected.length})
          </h3>
          <div className="space-y-2">
            {rejected.map((r) => (
              <div key={r.id} className="rounded-lg border border-amber-500/10 bg-[#0A0C16] p-3 text-sm text-gray-500">
                {r.customer_name} &middot; {r.agency_name}
                {r.reject_reason ? ` — ${r.reject_reason}` : ""}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
