import { NextRequest, NextResponse } from 'next/server';
import Stripe from 'stripe';
import { createClient } from '@supabase/supabase-js';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2025-02-24.acacia',
});

// Client Supabase "admin" : utilise la cle service_role, qui contourne les
// regles de securite (RLS), pour pouvoir marquer une reservation comme
// payee cote serveur, une fois le paiement Stripe verifie.
const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

// Verifie aupres de Stripe qu'une session de paiement a bien ete reglee,
// puis met a jour la reservation correspondante dans Supabase.
export async function GET(request: NextRequest) {
  const sessionId = request.nextUrl.searchParams.get('session_id');
  const bookingId = request.nextUrl.searchParams.get('booking');

  if (!sessionId || !bookingId) {
    return NextResponse.json({ error: 'Paramètres manquants.' }, { status: 400 });
  }

  try {
    const session = await stripe.checkout.sessions.retrieve(sessionId);

    const paymentIntentId =
      typeof session.payment_intent === 'string'
        ? session.payment_intent
        : session.payment_intent?.id ?? null;

    if (session.payment_status === 'paid' && session.metadata?.booking_id === bookingId) {
      await supabaseAdmin
        .from('bookings')
        .update({
          payment_status: 'paid',
          stripe_session_id: sessionId,
          stripe_payment_intent_id: paymentIntentId,
        })
        .eq('id', bookingId);

      // On renvoie directement les infos de la reservation (via la cle
      // service_role, qui contourne les regles de securite), pour que la
      // page de confirmation n'ait pas besoin de les relire elle-meme.
      const { data: booking } = await supabaseAdmin
        .from('bookings')
        .select('id, confirmation_code, total_price, booking_fee_eur, payment_status')
        .eq('id', bookingId)
        .maybeSingle();

      return NextResponse.json({ paid: true, booking });
    }

    return NextResponse.json({ paid: false });
  } catch (err: any) {
    console.error('Erreur vérification paiement:', err);
    return NextResponse.json(
      { error: err.message || 'Erreur serveur.' },
      { status: 500 }
    );
  }
}
