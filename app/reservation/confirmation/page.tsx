'use client';

import { useEffect, useState, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { CheckCircle2, Lock, XCircle } from 'lucide-react';

interface BookingSummary {
  id: string;
  confirmation_code: string;
  total_price: number;
  booking_fee_eur: number;
  payment_status: string;
}

function ConfirmationContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const bookingId = searchParams.get('booking') ?? '';
  const sessionId = searchParams.get('session_id') ?? '';

  const [status, setStatus] = useState<'checking' | 'paid' | 'failed'>('checking');
  const [booking, setBooking] = useState<BookingSummary | null>(null);

  useEffect(() => {
    (async () => {
      if (!bookingId || !sessionId) {
        setStatus('failed');
        return;
      }

      try {
        const res = await fetch(
          `/api/verify-payment?session_id=${encodeURIComponent(
            sessionId
          )}&booking=${encodeURIComponent(bookingId)}`
        );
        const data = await res.json();

        if (data.paid) {
          setBooking(data.booking ?? null);
          setStatus('paid');
        } else {
          setStatus('failed');
        }
      } catch {
        setStatus('failed');
      }
    })();
  }, [bookingId, sessionId]);

  if (status === 'checking') {
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 text-white flex items-center justify-center">
        <div className="text-2xl">V&eacute;rification du paiement...</div>
      </div>
    );
  }

  if (status === 'failed') {
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 text-white flex items-center justify-center px-6">
        <div className="text-center max-w-md">
          <XCircle size={64} className="text-red-500 mx-auto mb-6" />
          <h2 className="text-3xl font-light text-white mb-3">Paiement non confirm&eacute;</h2>
          <p className="text-gray-400 mb-6">
            Nous n'avons pas pu confirmer votre paiement. Si le montant a &eacute;t&eacute;
            d&eacute;bit&eacute;, contactez notre support avec votre num&eacute;ro de
            r&eacute;servation.
          </p>
          <button
            onClick={() => router.push('/aide')}
            className="bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-black font-semibold px-6 py-3 rounded-lg transition"
          >
            Contacter le support
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 text-white flex items-center justify-center px-6">
      <div className="text-center max-w-md">
        <CheckCircle2 size={64} className="text-green-500 mx-auto mb-6" />
        <h2 className="text-3xl font-light text-white mb-3">R&eacute;servation confirm&eacute;e !</h2>
        <p className="text-gray-400 mb-6">
          Votre acompte de r&eacute;servation a bien &eacute;t&eacute; re&ccedil;u. L'agence va
          confirmer votre r&eacute;servation tr&egrave;s prochainement.
        </p>

        {booking?.confirmation_code && (
          <div className="bg-gray-900/60 border border-amber-500/30 rounded-xl p-6 mb-8">
            <div className="flex items-center justify-center gap-2 text-amber-500 mb-2">
              <Lock size={18} />
              <span className="text-sm font-medium">Votre code de confirmation</span>
            </div>
            <p className="text-4xl font-mono tracking-widest text-white mb-2">
              {booking.confirmation_code}
            </p>
            <p className="text-xs text-gray-500">
              Donnez ce code &agrave; l'agence au moment de la remise du v&eacute;hicule, avec le
              r&egrave;glement du prix de la location
              {booking.total_price
                ? ` (${booking.total_price.toLocaleString('fr-FR')} DH)`
                : ''}
              .
            </p>
          </div>
        )}

        <button
          onClick={() => router.push('/client/tableau-de-bord')}
          className="bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-black font-semibold px-6 py-3 rounded-lg transition"
        >
          Voir mes r&eacute;servations
        </button>
      </div>
    </div>
  );
}

export default function ReservationConfirmationPage() {
  return (
    <Suspense
      fallback={<div className="min-h-screen bg-slate-950 text-white p-8">Chargement...</div>}
    >
      <ConfirmationContent />
    </Suspense>
  );
}
