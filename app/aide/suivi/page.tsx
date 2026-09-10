"use client";

import { useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabaseClient";

interface TicketStatus {
  reference: string;
  subject: string;
  status: string;
  created_at: string;
  updated_at: string;
}

const STATUS_LABEL: Record<string, { label: string; color: string }> = {
  ouvert: { label: "Re\u00e7u", color: "bg-amber-100 text-amber-700" },
  en_cours: { label: "En cours de traitement", color: "bg-blue-100 text-blue-700" },
  resolu: { label: "R\u00e9solu", color: "bg-green-100 text-green-700" },
};

export default function SuiviTicketPage() {
  const [reference, setReference] = useState("");
  const [ticket, setTicket] = useState<TicketStatus | null | undefined>(undefined);
  const [loading, setLoading] = useState(false);

  async function handleSearch() {
    if (!reference.trim()) return;
    setLoading(true);
    const { data } = await supabase.rpc("track_ticket", {
      p_reference: reference.trim().toUpperCase(),
    });
    setLoading(false);
    const result = (data as TicketStatus[]) ?? [];
    setTicket(result.length > 0 ? result[0] : null);
  }

  return (
    <div className="min-h-screen bg-[#F6F1E7]">
      <header className="border-b border-[#10312B]/10 bg-[#10312B] px-4 py-4 sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          <Link
            href="/"
            className="font-[family-name:var(--font-display)] text-xl italic text-[#F6F1E7]"
          >
            Twiza Mobility
          </Link>
          <nav className="flex items-center gap-6 text-sm text-[#F6F1E7]/60">
            <Link href="/" className="hover:text-[#F6F1E7]">Accueil</Link>
            <Link href="/client/connexion" className="hover:text-[#F6F1E7]">Mon compte</Link>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-xl px-4 py-16 sm:px-6 lg:px-8">
        <h1 className="font-[family-name:var(--font-display)] text-3xl font-medium text-[#22201B]">
          Suivre ma demande
        </h1>
        <p className="mt-2 text-[#22201B]/70">
          Entrez la r&eacute;f&eacute;rence re&ccedil;ue lors de votre signalement (ex: TWZ-4821).
        </p>

        <div className="mt-8 flex gap-2">
          <input
            type="text"
            value={reference}
            onChange={(e) => setReference(e.target.value)}
            placeholder="TWZ-4821"
            className="flex-1 rounded-lg border border-[#22201B]/15 px-3 py-2 text-sm uppercase outline-none focus:border-[#C89B3C]"
          />
          <button
            onClick={handleSearch}
            disabled={loading}
            className="rounded-lg bg-[#C89B3C] px-5 py-2 text-sm font-semibold text-[#22201B] hover:bg-[#B98A2E] disabled:opacity-50"
          >
            {loading ? "..." : "Suivre"}
          </button>
        </div>

        {ticket === null && (
          <p className="mt-6 text-sm text-[#A8552E]">
            Aucune demande trouv&eacute;e avec cette r&eacute;f&eacute;rence.
          </p>
        )}

        {ticket && (
          <div className="mt-8 rounded-2xl border border-[#22201B]/10 bg-white p-6">
            <div className="flex items-center justify-between">
              <p className="font-medium text-[#22201B]">{ticket.subject}</p>
              <span
                className={`rounded-full px-3 py-1 text-xs font-medium ${
                  STATUS_LABEL[ticket.status]?.color ?? "bg-gray-100 text-gray-600"
                }`}
              >
                {STATUS_LABEL[ticket.status]?.label ?? ticket.status}
              </span>
            </div>
            <p className="mt-2 text-sm text-[#22201B]/60">
              R&eacute;f&eacute;rence : {ticket.reference}
            </p>
          </div>
        )}
      </main>
    </div>
  );
}
