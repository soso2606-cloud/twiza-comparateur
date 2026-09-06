"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import Link from "next/link";

type Booking = {
  id: string;
  agency_id: string;
  customer_name: string;
};

type Agency = {
  id: string;
  name: string;
};

export default function AvisPage() {
  const params = useParams();
  const bookingId = params?.bookingId as string;

  const [loading, setLoading] = useState(true);
  const [booking, setBooking] = useState<Booking | null>(null);
  const [agency, setAgency] = useState<Agency | null>(null);

  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    (async () => {
      const { data: bookingData } = await supabase
        .from("bookings")
        .select("id, agency_id, customer_name")
        .eq("id", bookingId)
        .single();

      if (bookingData) {
        setBooking(bookingData as Booking);
        const { data: agencyData } = await supabase
          .from("agencies")
          .select("id, name")
          .eq("id", (bookingData as Booking).agency_id)
          .single();
        if (agencyData) setAgency(agencyData as Agency);
      }
      setLoading(false);
    })();
  }, [bookingId]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (rating === 0) {
      setError("Merci de choisir une note.");
      return;
    }
    if (!booking) return;

    setSubmitting(true);

    const { error: insertError } = await supabase.from("reviews").insert({
      booking_id: booking.id,
      agency_id: booking.agency_id,
      customer_name: booking.customer_name,
      rating,
      comment: comment || null,
    });

    setSubmitting(false);

    if (insertError) {
      setError("Une erreur est survenue. Merci de réessayer.");
      return;
    }

    setSubmitted(true);
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <p className="text-gray-500">Chargement…</p>
      </div>
    );
  }

  if (!booking || !agency) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4 text-center">
        <p className="text-gray-500">
          Réservation introuvable.{" "}
          <Link href="/" className="underline">
            Retour à l'accueil
          </Link>
        </p>
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4 text-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Merci pour votre avis !
          </h1>
          <p className="mt-2 text-gray-600">
            Votre retour aide {agency.name} à s'améliorer.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header
        className="px-4 py-5 sm:px-6 lg:px-8"
        style={{ backgroundColor: "#0C2340" }}
      >
        <div className="mx-auto max-w-2xl">
          <Link href="/" className="text-xl font-bold text-white">
            Twiza Mobility
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-2xl px-4 py-12 sm:px-6 lg:px-8">
        <h1 className="text-2xl font-bold text-gray-900">
          Comment s'est passée votre location ?
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Chez {agency.name}, bonjour {booking.customer_name}
        </p>

        <form
          onSubmit={handleSubmit}
          className="mt-6 space-y-6 rounded-xl border border-gray-200 bg-white p-6 shadow-sm"
        >
          <div>
            <p className="text-sm font-medium text-gray-700">Votre note</p>
            <div className="mt-2 flex gap-2">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setRating(n)}
                  className="text-3xl leading-none"
                  style={{ color: n <= rating ? "#B67B57" : "#D1D5DB" }}
                  aria-label={`${n} étoile${n > 1 ? "s" : ""}`}
                >
                  ★
                </button>
              ))}
            </div>
          </div>

          <div>
            <label
              htmlFor="comment"
              className="text-sm font-medium text-gray-700"
            >
              Un commentaire (facultatif)
            </label>
            <Textarea
              id="comment"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Votre expérience avec cette agence…"
              rows={4}
              className="mt-2"
            />
          </div>

          {error && (
            <p className="text-sm font-medium" style={{ color: "#B8442B" }}>
              {error}
            </p>
          )}

          <Button
            type="submit"
            disabled={submitting}
            className="w-full text-white"
            style={{ backgroundColor: "#B67B57" }}
          >
            {submitting ? "Envoi…" : "Envoyer mon avis"}
          </Button>
        </form>
      </main>
    </div>
  );
}
