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
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  { auth: { persistSession: false, autoRefreshToken: false } }
);

// Envoie l'email de confirmation complet (avec le PDF des conditions en
// piece jointe), une fois le paiement confirme. Ne bloque jamais la
// reponse de cette route si l'envoi echoue.
async function sendConfirmationEmail(origin: string, bookingId: string) {
  try {
    const { data: booking } = await supabaseAdmin
      .from('bookings')
      .select(
        'customer_name, customer_email, agency_id, vehicle_id, start_date, end_date, pickup_city, total_price, booking_fee_eur, confirmation_code'
      )
      .eq('id', bookingId)
      .maybeSingle();

    if (!booking?.customer_email) return;

    const [{ data: vehicle }, { data: agency }] = await Promise.all([
      supabaseAdmin
        .from('vehicles_public')
        .select('brand, model')
        .eq('id', booking.vehicle_id)
        .maybeSingle(),
      supabaseAdmin
        .from('agencies_public')
        .select('name, city')
        .eq('id', booking.agency_id)
        .maybeSingle(),
    ]);

    await fetch(`${origin}/api/send-booking-confirmation`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-twiza-internal-secret': process.env.TWIZA_INTERNAL_API_SECRET || '',
      },
      body: JSON.stringify({
        customerEmail: booking.customer_email,
        customerName: booking.customer_name,
        agencyName: agency?.name ?? '',
        agencyCity: agency?.city ?? booking.pickup_city ?? '',
        vehicleLabel: vehicle ? `${vehicle.brand} ${vehicle.model}` : '',
        startDate: booking.start_date,
        endDate: booking.end_date,
        rentalPriceMad: booking.total_price,
        bookingFeeEur: booking.booking_fee_eur,
        confirmationCode: booking.confirmation_code,
      }),
    });
  } catch (err) {
    console.error("Erreur envoi email de confirmation:", err);
  }
}

// Verifie aupres de Stripe qu'une session de paiement a bien ete reglee,
// puis met a jour la reservation correspondante dans Supabase.
export async function GET(request: NextRequest) {
  const sessionId = request.nextUrl.searchParams.get('session_id');
  const bookingId = request.nextUrl.searchParams.get('booking');

  if (!sessionId || !bookingId) {
    return NextResponse.json({ error: 'Paramètres manquants.' }, { status: 400 });
  }

  try {
    const { data: existing, error: bookingError } = await supabaseAdmin
      .from('bookings')
      .select('id, payment_status, booking_fee_eur, stripe_session_id')
      .eq('id', bookingId)
      .maybeSingle();

    if (bookingError || !existing) {
      return NextResponse.json({ error: 'Réservation introuvable.' }, { status: 404 });
    }

    const session = await stripe.checkout.sessions.retrieve(sessionId);
    const expectedAmount = Math.round(Number(existing.booking_fee_eur) * 100);

    // Check the exact Stripe session, booking metadata, currency and amount.
    // A paid session for a different amount must never mark this booking paid.
    if (
      session.payment_status !== 'paid' ||
      session.metadata?.booking_id !== bookingId ||
      session.client_reference_id !== bookingId ||
      session.currency !== 'eur' ||
      !Number.isSafeInteger(expectedAmount) ||
      expectedAmount <= 0 ||
      session.amount_total !== expectedAmount ||
      (existing.stripe_session_id && existing.stripe_session_id !== sessionId)
    ) {
      return NextResponse.json({ paid: false });
    }

    const paymentIntentId =
      typeof session.payment_intent === 'string'
        ? session.payment_intent
        : session.payment_intent?.id ?? null;

    const alreadyPaid = existing.payment_status === 'paid';

    if (!alreadyPaid) {
      const { data: updated, error: updateError } = await supabaseAdmin
        .from('bookings')
        .update({
          payment_status: 'paid',
          stripe_session_id: sessionId,
          stripe_payment_intent_id: paymentIntentId,
        })
        .eq('id', bookingId)
        .eq('payment_status', 'pending')
        .select('id')
        .maybeSingle();

      if (updateError || !updated) {
        // A concurrent request or a non-pending state must be reconciled, not
        // silently overwritten as paid.
        const { data: latest } = await supabaseAdmin
          .from('bookings')
          .select('payment_status, stripe_session_id')
          .eq('id', bookingId)
          .maybeSingle();

        if (latest?.payment_status !== 'paid' || latest.stripe_session_id !== sessionId) {
          return NextResponse.json({ error: 'État du paiement à vérifier.' }, { status: 409 });
        }
      } else {
        const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://www.twizamobility.com').replace(/\/$/, '');
        await sendConfirmationEmail(siteUrl, bookingId);
      }
    } else if (existing.stripe_session_id !== sessionId) {
      return NextResponse.json({ paid: false });
    }

    const { data: booking } = await supabaseAdmin
      .from('bookings')
      .select('id, confirmation_code, total_price, booking_fee_eur, payment_status')
      .eq('id', bookingId)
      .maybeSingle();

    return NextResponse.json({ paid: true, booking });
  } catch (err: any) {
    console.error('Erreur vérification paiement:', err);
    return NextResponse.json(
      { error: err.message || 'Erreur serveur.' },
      { status: 500 }
    );
  }
}
