import { NextRequest, NextResponse } from 'next/server';
import Stripe from 'stripe';
import { createClient } from '@supabase/supabase-js';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2025-02-24.acacia',
});

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  { auth: { persistSession: false, autoRefreshToken: false } }
);

function bookingFeeForDates(startDate: string, endDate: string): number | null {
  // Date-only values are parsed in UTC to avoid timezone/DST differences.
  const start = new Date(`${startDate}T00:00:00.000Z`);
  const end = new Date(`${endDate}T00:00:00.000Z`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(startDate) ||
      !/^\d{4}-\d{2}-\d{2}$/.test(endDate) ||
      Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) ||
      start.toISOString().slice(0, 10) !== startDate ||
      end.toISOString().slice(0, 10) !== endDate ||
      end <= start) return null;

  const days = Math.round((end.getTime() - start.getTime()) / 86400000);
  if (days < 1 || days > 365) return null;
  if (days <= 3) return 15;
  if (days <= 7) return 20;
  if (days <= 14) return 30;
  return 40;
}

// The browser may submit a booking ID, but never determines the amount charged.
// The authoritative dates and stored booking are re-read server-side.
export async function POST(request: NextRequest) {
  try {
    if (!process.env.STRIPE_SECRET_KEY ||
        !process.env.NEXT_PUBLIC_SUPABASE_URL ||
        !process.env.SUPABASE_SERVICE_ROLE_KEY) {
      return NextResponse.json({ error: 'Le paiement est temporairement indisponible.' }, { status: 503 });
    }

    const body = await request.json().catch(() => null);
    const bookingId = typeof body?.bookingId === 'string' ? body.bookingId : '';
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(bookingId)) {
      return NextResponse.json({ error: 'Réservation invalide.' }, { status: 400 });
    }

    const { data: booking, error: bookingError } = await supabaseAdmin
      .from('bookings')
      .select('id, agency_id, vehicle_id, customer_email, start_date, end_date, booking_fee_eur, payment_status, stripe_session_id')
      .eq('id', bookingId)
      .maybeSingle();

    if (bookingError || !booking) {
      return NextResponse.json({ error: 'Réservation introuvable.' }, { status: 404 });
    }

    if (booking.payment_status === 'paid') {
      return NextResponse.json({ error: 'Cette réservation est déjà payée.' }, { status: 409 });
    }
    if (booking.payment_status && booking.payment_status !== 'pending') {
      return NextResponse.json({ error: 'Cette réservation ne peut pas être payée.' }, { status: 409 });
    }

    const amountEur = bookingFeeForDates(booking.start_date, booking.end_date);
    if (amountEur === null) {
      return NextResponse.json({ error: 'Les dates de réservation sont invalides.' }, { status: 400 });
    }

    // Reject inconsistent records rather than trusting a fee supplied by the browser.
    if (Number(booking.booking_fee_eur) !== amountEur) {
      console.error('Frais de réservation incohérents pour la réservation', bookingId);
      return NextResponse.json({ error: 'Le montant de réservation doit être vérifié par le support.' }, { status: 409 });
    }

    if (!booking.vehicle_id || !booking.agency_id) {
      return NextResponse.json({ error: 'Réservation incomplète.' }, { status: 409 });
    }

    const { data: vehicle } = await supabaseAdmin
      .from('vehicles_public')
      .select('brand, model, agency_id')
      .eq('id', booking.vehicle_id)
      .maybeSingle();
    const { data: agency } = await supabaseAdmin
      .from('agencies_public')
      .select('name')
      .eq('id', booking.agency_id)
      .maybeSingle();

    if (!vehicle || vehicle.agency_id !== booking.agency_id) {
      return NextResponse.json({ error: 'Le véhicule associé à cette réservation est introuvable.' }, { status: 409 });
    }

    // Use a configured canonical URL; never redirect Stripe to an arbitrary Origin header.
    const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://www.twizamobility.com').replace(/\/$/, '');
    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      payment_method_types: ['card'],
      client_reference_id: booking.id,
      customer_email: booking.customer_email || undefined,
      client_reference_id: booking.id,
      line_items: [{
        price_data: {
          currency: 'eur',
          product_data: {
            name: `Frais de réservation Twiza — ${vehicle.brand} ${vehicle.model}${agency?.name ? ` (${agency.name})` : ''}`,
          },
          unit_amount: amountEur * 100,
        },
        quantity: 1,
      }],
      metadata: {
        booking_id: booking.id,
        booking_fee_eur: String(amountEur),
      },
      success_url: `${siteUrl}/reservation/confirmation?booking=${encodeURIComponent(booking.id)}&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${siteUrl}/reservation?vehicle=${encodeURIComponent(booking.vehicle_id)}&payment=cancelled`,
    }, {
      idempotencyKey: `twiza-booking-checkout-${booking.id}`,
    });

    const { error: updateError } = await supabaseAdmin
      .from('bookings')
      .update({ stripe_session_id: session.id })
      .eq('id', booking.id)
      .neq('payment_status', 'paid');

    if (updateError) {
      console.error('Impossible de lier la session Stripe à la réservation', booking.id);
      return NextResponse.json({ error: 'Impossible de préparer le paiement. Réessayez ou contactez le support.' }, { status: 500 });
    }

    return NextResponse.json({ url: session.url });
  } catch (err) {
    console.error('Erreur création session Stripe:', err);
    return NextResponse.json({ error: 'Impossible de créer le paiement pour le moment.' }, { status: 500 });
  }
}
