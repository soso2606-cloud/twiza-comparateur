import { NextRequest, NextResponse } from 'next/server';
import Stripe from 'stripe';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2025-02-24.acacia',
});

// Cree une session de paiement Stripe pour les frais de reservation Twiza
// (en euros, forfait fixe selon la duree, non deductible du prix de
// location). Le prix de la location lui-meme n'est jamais envoye a
// Stripe : il est paye a l'agence, sur place.
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      bookingId,
      amountEur,
      vehicleLabel,
      agencyName,
      customerEmail,
      vehicleId,
      start,
      end,
    } = body;

    if (!bookingId || !amountEur || amountEur <= 0) {
      return NextResponse.json(
        { error: 'Données de réservation invalides.' },
        { status: 400 }
      );
    }

    const origin =
      request.headers.get('origin') || `https://${request.headers.get('host')}`;

    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      payment_method_types: ['card'],
      customer_email: customerEmail || undefined,
      line_items: [
        {
          price_data: {
            currency: 'eur',
            product_data: {
              name: `Frais de réservation Twiza — ${vehicleLabel || 'véhicule'}${
                agencyName ? ' (' + agencyName + ')' : ''
              }`,
            },
            unit_amount: Math.round(amountEur * 100),
          },
          quantity: 1,
        },
      ],
      metadata: {
        booking_id: bookingId,
      },
      success_url: `${origin}/reservation/confirmation?booking=${bookingId}&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/reservation?vehicle=${vehicleId || ''}&start=${
        start || ''
      }&end=${end || ''}&payment=cancelled`,
    });

    return NextResponse.json({ url: session.url });
  } catch (err: any) {
    console.error('Erreur création session Stripe:', err);
    return NextResponse.json(
      { error: err.message || 'Erreur serveur.' },
      { status: 500 }
    );
  }
}
