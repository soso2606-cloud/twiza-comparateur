"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabaseClient";

// Panneau "Maitre" à insérer dans la fiche d'un ticket SAV (dans ton
// SupportTab.tsx existant). Autonome : il ne dépend que des props ci-dessous.
//
// Utilisation dans SupportTab.tsx, à l'intérieur de la carte d'un ticket :
//   <MaitreReplyPanel ticket={t} onSent={loadData} />
//
// où `t` doit avoir au moins : id, reference, subject, message,
// contact_name, contact_email, admin_response (peut être null).

interface TicketForMaitre {
  id: string;
  reference: string;
  subject: string;
  message: string;
  category?: string;
  contact_name: string;
  contact_email: string | null;
  admin_response?: string | null;
}

export function MaitreReplyPanel({
  ticket,
  onSent,
}: {
  ticket: TicketForMaitre;
  onSent?: () => void;
}) {
  const [draft, setDraft] = useState(ticket.admin_response || "");
  const [draftId, setDraftId] = useState<string | null>(null);
  const [generating, setGenerating] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  async function handleGenerate() {
    setGenerating(true);
    setError("");
    try {
      const res = await fetch("/api/maitre/sav-reply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subject: ticket.subject,
          message: ticket.message,
          contactName: ticket.contact_name,
          category: ticket.category,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Maitre n'a pas pu générer de suggestion.");
        setGenerating(false);
        return;
      }
      setDraft(data.draft);

      const { data: logId, error: logError } = await supabase.rpc("admin_log_ai_draft", {
        p_ticket_id: ticket.id,
        p_draft_text: data.draft,
      });
      if (!logError && logId) {
        setDraftId(logId as string);
      }
    } catch {
      setError("Maitre est injoignable pour le moment.");
    }
    setGenerating(false);
  }

  async function handleSend() {
    if (!draft.trim()) {
      setError("Le message est vide.");
      return;
    }
    setSending(true);
    setError("");

    const { error: rpcError } = await supabase.rpc("admin_send_ticket_response", {
      p_ticket_id: ticket.id,
      p_response_text: draft.trim(),
      p_draft_id: draftId,
    });

    if (rpcError) {
      setError(rpcError.message);
      setSending(false);
      return;
    }

    if (ticket.contact_email) {
      await fetch("/api/send-ticket-response", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerEmail: ticket.contact_email,
          customerName: ticket.contact_name,
          subject: ticket.subject,
          responseText: draft.trim(),
          reference: ticket.reference,
        }),
      });
    }

    setSending(false);
    setSent(true);
    onSent?.();
  }

  return (
    <div className="mt-3 rounded-lg border border-amber-500/20 bg-white/5 p-3">
      <div className="mb-2 flex items-center justify-between">
        <span className="text-xs font-semibold text-amber-300">Maitre — assistant SAV</span>
        <button
          onClick={handleGenerate}
          disabled={generating}
          className="rounded border border-amber-600 px-2 py-1 text-xs text-amber-300 hover:bg-amber-500/10 disabled:opacity-40"
        >
          {generating ? "Génération..." : "Générer une suggestion"}
        </button>
      </div>

      <textarea
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        rows={4}
        placeholder="La suggestion de Maitre apparaîtra ici — modifiable avant envoi."
        className="w-full rounded-lg border border-gray-700 bg-gray-800/50 px-3 py-2 text-sm text-white focus:border-amber-500 focus:outline-none"
      />

      {error && <p className="mt-1 text-xs text-red-400">{error}</p>}
      {sent && <p className="mt-1 text-xs text-green-400">Réponse envoyée au client.</p>}

      <div className="mt-2 flex justify-end">
        <button
          onClick={handleSend}
          disabled={sending || !draft.trim()}
          className="rounded-lg bg-gradient-to-r from-amber-600 to-amber-500 px-4 py-1.5 text-xs font-semibold text-black hover:from-amber-500 hover:to-amber-400 disabled:opacity-50"
        >
          {sending ? "Envoi..." : "Envoyer au client"}
        </button>
      </div>
    </div>
  );
}
