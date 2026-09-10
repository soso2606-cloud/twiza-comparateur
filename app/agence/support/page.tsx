"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";

export default function AgenceSupportPage() {
  const router = useRouter();
  const [agencyId, setAgencyId] = useState<string | null>(null);
  const [agencyName, setAgencyName] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [reference, setReference] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        router.push("/agence/connexion");
        return;
      }
      const { data } = await supabase
        .from("agencies")
        .select("id, name")
        .eq("owner_id", user.id)
        .maybeSingle();
      if (data) {
        setAgencyId(data.id);
        setAgencyName(data.name);
      }
    })();
  }, [router]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!subject.trim() || !message.trim() || !agencyId) {
      setError("Merci de remplir tous les champs.");
      return;
    }
    setSubmitting(true);
    setError("");

    const { data: refData } = await supabase.rpc("generate_ticket_reference");
    const ref = (refData as string) ?? `TWZ-${Date.now()}`;

    const { error: insertError } = await supabase.from("support_tickets").insert({
      reference: ref,
      source: "agence",
      agency_id: agencyId,
      contact_name: agencyName,
      subject: subject.trim(),
      message: message.trim(),
    });

    setSubmitting(false);

    if (insertError) {
      setError("\u00c9chec de l'envoi. Merci de r\u00e9essayer.");
      return;
    }

    setReference(ref);
    setSubject("");
    setMessage("");
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="border-b border-gray-200 bg-white px-4 py-4 sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-3xl items-center justify-between">
          <Link href="/agence/tableau-de-bord" className="text-lg font-bold text-[#0C2340]">
            &larr; Retour au dashboard
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
        <h1 className="text-2xl font-bold text-gray-900">Contacter le support Twiza</h1>
        <p className="mt-2 text-gray-500">
          Une question, un souci technique, un litige avec un client ? &Eacute;crivez-nous.
        </p>

        {reference ? (
          <div className="mt-8 rounded-xl border border-green-200 bg-green-50 p-6">
            <p className="font-medium text-green-800">
              Votre demande a bien &eacute;t&eacute; envoy&eacute;e, l'&eacute;quipe Support Twiza s'en occupe.
            </p>
            <p className="mt-2 text-sm text-green-700">
              R&eacute;f&eacute;rence : <strong>{reference}</strong>
            </p>
            <button
              onClick={() => setReference(null)}
              className="mt-4 text-sm font-medium text-green-800 underline"
            >
              Envoyer une autre demande
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-8 space-y-4 rounded-xl border border-gray-200 bg-white p-6">
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">Sujet</label>
              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Ex : facture incorrecte"
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">Message</label>
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                rows={5}
                placeholder="D&eacute;crivez votre demande"
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
              />
            </div>
            {error && <p className="text-sm text-red-600">{error}</p>}
            <button
              type="submit"
              disabled={submitting}
              className="rounded-lg bg-[#0C2340] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#0a1c33] disabled:opacity-50"
            >
              {submitting ? "Envoi..." : "Envoyer au support"}
            </button>
          </form>
        )}
      </main>
    </div>
  );
}
