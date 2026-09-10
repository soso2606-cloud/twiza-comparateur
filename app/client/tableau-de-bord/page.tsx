"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/lib/supabaseClient";

interface BookingRow {
  id: string;
  agency_name: string;
  start_date: string;
  end_date: string;
  total_price: number;
  status: string;
}

const STATUS_LABEL: Record<string, string> = {
  pending: "En attente",
  confirmed: "Confirm\u00e9e",
  cancelled: "Annul\u00e9e",
};

export default function ClientTableauDeBordPage() {
  const router = useRouter();
  const [clientName, setClientName] = useState("");
  const [bookings, setBookings] = useState<BookingRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const [ticketBookingId, setTicketBookingId] = useState<string | null>(null);
  const [ticketSubject, setTicketSubject] = useState("");
  const [ticketMessage, setTicketMessage] = useState("");
  const [ticketSubmitting, setTicketSubmitting] = useState(false);
  const [ticketReference, setTicketReference] = useState<string | null>(null);
  const [error, setError] = useState("");

  const loadData = useCallback(async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      router.push("/client/connexion");
      return;
    }

    const { data: clientData } = await supabase
      .from("clients")
      .select("name")
      .eq("id", user.id)
      .maybeSingle();
    if (clientData) {
      setClientName(clientData.name);
    }

    const { data: bookingData, error: bookingError } = await supabase.rpc("my_bookings");
    if (bookingError) {
      setLoadError(bookingError.message);
    }
    setBookings((bookingData as BookingRow[]) ?? []);
    setLoading(false);
  }, [router]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  async function handleLogout() {
    await supabase.auth.signOut();
    router.push("/client/connexion");
  }

  async function handleSubmitTicket(e: React.FormEvent) {
    e.preventDefault();
    if (!ticketSubject.trim() || !ticketMessage.trim()) {
      setError("Merci de remplir tous les champs.");
      return;
    }
    setTicketSubmitting(true);
    setError("");

    const {
      data: { user },
    } = await supabase.auth.getUser();

    const { data: refData } = await supabase.rpc("generate_ticket_reference");
    const reference = (refData as string) ?? `TWZ-${Date.now()}`;

    const { error: insertError } = await supabase.from("support_tickets").insert({
      reference,
      source: "client",
      client_id: user?.id ?? null,
      booking_id: ticketBookingId,
      contact_name: clientName || "Client",
      contact_email: user?.email ?? null,
      subject: ticketSubject.trim(),
      message: ticketMessage.trim(),
    });

    setTicketSubmitting(false);

    if (insertError) {
      setError("\u00c9chec de l'envoi. Merci de r\u00e9essayer.");
      return;
    }

    setTicketReference(reference);
    setTicketBookingId(null);
    setTicketSubject("");
    setTicketMessage("");
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F6F1E7]">
        <p className="text-[#22201B]/60">Chargement...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F6F1E7]">
      <header className="border-b border-[#10312B]/10 bg-[#10312B] px-4 py-4 sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-4xl items-center justify-between">
          <Link
            href="/"
            className="font-[family-name:var(--font-display)] text-xl italic text-[#F6F1E7]"
          >
            Twiza Mobility
          </Link>
          <div className="flex items-center gap-4">
            <Link href="/" className="text-sm text-[#F6F1E7]/60 hover:text-[#F6F1E7]">
              Accueil
            </Link>
            <Link href="/aide/suivi" className="text-sm text-[#F6F1E7]/60 hover:text-[#F6F1E7]">
              Suivre une demande
            </Link>
            <span className="text-sm text-[#F6F1E7]/60">{clientName}</span>
            <button
              onClick={handleLogout}
              className="rounded-lg border border-[#F6F1E7]/20 px-3 py-1.5 text-sm text-[#F6F1E7]/70 hover:bg-white/5 hover:text-[#F6F1E7]"
            >
              D&eacute;connexion
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
        <h1 className="font-[family-name:var(--font-display)] text-3xl font-medium text-[#22201B]">
          Bonjour {clientName || ""}
        </h1>
        <p className="mt-2 text-[#22201B]/70">Voici vos r&eacute;servations.</p>

        {loadError && (
          <div className="mt-4 rounded-lg border border-[#A8552E]/30 bg-[#A8552E]/10 p-4 text-sm text-[#A8552E]">
            Une erreur technique a emp&ecirc;ch&eacute; le chargement de vos r&eacute;servations : {loadError}
          </div>
        )}

        {bookings.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-[#22201B]/10 bg-white p-8 text-center">
            <p className="text-[#22201B]/60">
              Aucune r&eacute;servation pour le moment.
            </p>
            <Link
              href="/"
              className="mt-4 inline-block rounded-lg bg-[#C89B3C] px-5 py-2 text-sm font-semibold text-[#22201B] hover:bg-[#B98A2E]"
            >
              Comparer les offres
            </Link>
          </div>
        ) : (
          <div className="mt-8 space-y-3">
            {bookings.map((b) => (
              <div key={b.id} className="rounded-xl border border-[#22201B]/10 bg-white p-5">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="font-medium text-[#22201B]">{b.agency_name}</p>
                    <p className="mt-1 text-sm text-[#22201B]/60">
                      {b.start_date} &rarr; {b.end_date}
                    </p>
                    <p className="mt-1 text-sm text-[#22201B]/60">
                      {Number(b.total_price).toLocaleString("fr-FR")} MAD
                    </p>
                  </div>
                  <span className="rounded-full bg-[#C89B3C]/15 px-3 py-1 text-xs font-medium text-[#A8552E]">
                    {STATUS_LABEL[b.status] ?? b.status}
                  </span>
                </div>
                <button
                  onClick={() => setTicketBookingId(b.id)}
                  className="mt-3 text-sm font-medium text-[#A8552E] hover:underline"
                >
                  Signaler un probl&egrave;me avec cette r&eacute;servation
                </button>
              </div>
            ))}
          </div>
        )}

        {ticketBookingId && (
          <div className="mt-8 rounded-2xl border border-[#22201B]/10 bg-white p-6">
            <h2 className="font-[family-name:var(--font-display)] text-xl font-medium text-[#22201B]">
              Contacter le support Twiza
            </h2>
            <form onSubmit={handleSubmitTicket} className="mt-4 space-y-3">
              <input
                type="text"
                value={ticketSubject}
                onChange={(e) => setTicketSubject(e.target.value)}
                placeholder="Sujet"
                className="w-full rounded-lg border border-[#22201B]/15 px-3 py-2 text-sm outline-none focus:border-[#C89B3C]"
              />
              <textarea
                value={ticketMessage}
                onChange={(e) => setTicketMessage(e.target.value)}
                placeholder="D&eacute;crivez votre probl&egrave;me"
                rows={4}
                className="w-full rounded-lg border border-[#22201B]/15 px-3 py-2 text-sm outline-none focus:border-[#C89B3C]"
              />
              {error && <p className="text-sm text-[#A8552E]">{error}</p>}
              <div className="flex gap-2">
                <button
                  type="submit"
                  disabled={ticketSubmitting}
                  className="rounded-lg bg-[#10312B] px-5 py-2 text-sm font-medium text-white hover:bg-[#0C2822] disabled:opacity-50"
                >
                  {ticketSubmitting ? "Envoi..." : "Envoyer"}
                </button>
                <button
                  type="button"
                  onClick={() => setTicketBookingId(null)}
                  className="rounded-lg px-5 py-2 text-sm text-[#22201B]/60 hover:bg-[#22201B]/5"
                >
                  Annuler
                </button>
              </div>
            </form>
          </div>
        )}

        {ticketReference && (
          <div className="mt-8 rounded-2xl border border-[#C89B3C]/40 bg-[#C89B3C]/10 p-6">
            <p className="font-medium text-[#22201B]">
              Votre signalement a bien &eacute;t&eacute; re&ccedil;u, l'&eacute;quipe Support Twiza s'en occupe.
            </p>
            <p className="mt-2 text-sm text-[#22201B]/70">
              R&eacute;f&eacute;rence de suivi : <strong>{ticketReference}</strong>
            </p>
          </div>
        )}
      </main>
    </div>
  );
}
