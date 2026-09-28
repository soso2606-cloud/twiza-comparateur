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
      headers: { 'Content-Type': 'application/json' },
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
    const session = await stripe.checkout.sessions.retrieve(sessionId);

    const paymentIntentId =
      typeof session.payment_intent === 'string'
        ? session.payment_intent
        : session.payment_intent?.id ?? null;

    if (session.payment_status === 'paid' && session.metadata?.booking_id === bookingId) {
      // On regarde si la reservation etait deja marquee payee avant cet
      // appel : si oui, l'email de confirmation a deja ete envoye lors du
      // premier appel, on ne le renvoie pas (ex : si le client rafraichit
      // la page de confirmation).
      const { data: existing } = await supabaseAdmin
        .from('bookings')
        .select('payment_status')
        .eq('id', bookingId)
        .maybeSingle();

      const alreadyPaid = existing?.payment_status === 'paid';

      await supabaseAdmin
        .from('bookings')
        .update({
          payment_status: 'paid',
          stripe_session_id: sessionId,
          stripe_payment_intent_id: paymentIntentId,
        })
        .eq('id', bookingId);

      if (!alreadyPaid) {
        await sendConfirmationEmail(request.nextUrl.origin, bookingId);
      }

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
