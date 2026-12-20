import { NextRequest, NextResponse } from 'next/server';
import { sendEmail } from '@/lib/resend';

function escapeHtml(value: unknown): string {
  const entities: Record<string, string> = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  };

  return String(value ?? '').replace(/[&<>"']/g, (char) => entities[char] ?? char);
}

export async function POST(request: NextRequest) {
  const internalSecret = process.env.TWIZA_INTERNAL_API_SECRET;
  if (!internalSecret || request.headers.get('x-twiza-internal-secret') !== internalSecret) {
    return NextResponse.json({ error: 'Non autorisé.' }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  if (!body || typeof body !== 'object') {
    return NextResponse.json({ error: 'Corps de requête invalide.' }, { status: 400 });
  }
  const {
    customerEmail,
    customerName,
    agencyName,
    agencyCity,
    vehicleLabel,
    startDate,
    endDate,
    rentalPriceMad,
    bookingFeeEur,
    confirmationCode,
  } = body;

  if (typeof customerEmail !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail) || typeof customerName !== 'string' || customerName.length > 200) {
    return NextResponse.json({ error: 'Informations manquantes.' }, { status: 400 });
  }

  const codeBlock = confirmationCode
    ? `
      <div style="background:#fff8ec; border:1px solid #D97706; border-radius:8px; padding:16px; margin:20px 0; text-align:center;">
        <p style="margin:0 0 8px 0; color:#92600a; font-size:12px; text-transform:uppercase; letter-spacing:1px;">Votre code de confirmation</p>
        <p style="margin:0; font-size:28px; font-weight:bold; letter-spacing:4px; color:#1a1a1a;">${escapeHtml(confirmationCode)}</p>
        <p style="margin:8px 0 0 0; color:#92600a; font-size:12px;">À donner à l'agence lors de la remise du véhicule.</p>
      </div>
    `
    : '';

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 500px; margin: 0 auto; color: #1a1a1a;">
      <h1 style="color: #D97706; font-weight: 300;">Twiza Mobility</h1>
      <p>Bonjour ${escapeHtml(customerName)},</p>
      <p>Vos frais de r&eacute;servation ont bien &eacute;t&eacute; re&ccedil;us. Voici le r&eacute;capitulatif complet de votre r&eacute;servation :</p>
      <table style="width: 100%; border-collapse: collapse; margin: 20px 0;">
        <tr><td style="padding: 8px 0; color: #666;">V&eacute;hicule</td><td style="padding: 8px 0; font-weight: bold;">${escapeHtml(vehicleLabel)}</td></tr>
        <tr><td style="padding: 8px 0; color: #666;">Agence</td><td style="padding: 8px 0; font-weight: bold;">${escapeHtml(agencyName)}${agencyCity ? ' &middot; ' + escapeHtml(agencyCity) : ''}</td></tr>
        <tr><td style="padding: 8px 0; color: #666;">Du</td><td style="padding: 8px 0; font-weight: bold;">${escapeHtml(startDate)}</td></tr>
        <tr><td style="padding: 8px 0; color: #666;">Au</td><td style="padding: 8px 0; font-weight: bold;">${escapeHtml(endDate)}</td></tr>
        <tr><td style="padding: 8px 0; color: #666;">Frais de r&eacute;servation (Twiza)</td><td style="padding: 8px 0; font-weight: bold;">${escapeHtml(bookingFeeEur)} &euro;</td></tr>
        <tr><td style="padding: 8px 0; color: #666;">Prix de la location (&agrave; l'agence)</td><td style="padding: 8px 0; font-weight: bold;">${escapeHtml(rentalPriceMad)} DH</td></tr>
      </table>
      ${codeBlock}
      <p>L'agence va confirmer votre r&eacute;servation prochainement. Les frais de r&eacute;servation ci-dessus ne sont pas d&eacute;ductibles du prix de la location : celui-ci se r&egrave;gle int&eacute;gralement et s&eacute;par&eacute;ment, directement &agrave; l'agence, au moment de la remise du v&eacute;hicule.</p>
      <p>Vous trouverez en pi&egrave;ce jointe les conditions applicables &agrave; votre r&eacute;servation.</p>
      <p style="color: #999; font-size: 12px; margin-top: 30px;">Support Twiza Mobility</p>
    </div>
  `;

  // Recupere le PDF statique des conditions de reservation, deploye avec le
  // site (public/documents/...), pour le joindre a l'email.
  let attachments: { filename: string; content: string }[] | undefined;
  try {
    const pdfRes = await fetch(`${request.nextUrl.origin}/documents/conditions-de-reservation-twiza.pdf`);
    if (pdfRes.ok) {
      const buffer = Buffer.from(await pdfRes.arrayBuffer());
      attachments = [
        {
          filename: 'Conditions-de-reservation-Twiza.pdf',
          content: buffer.toString('base64'),
        },
      ];
    }
  } catch {
    // Si le PDF ne peut pas etre recupere, on envoie quand meme l'email
    // sans piece jointe plutot que de bloquer la confirmation.
  }

  const result = await sendEmail({
    to: customerEmail,
    subject: 'Confirmation de paiement — Twiza Mobility',
    html,
    attachments,
  });

  if (!result.success) {
    return NextResponse.json({ error: result.error }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}
