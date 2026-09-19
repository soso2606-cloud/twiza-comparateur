import { NextResponse } from 'next/server';
import { sendEmail } from '@/lib/resend';

// Envoie par email la réponse au client d'un ticket SAV (que la réponse
// vienne d'un brouillon de Maitre ou soit écrite entièrement à la main).

export async function POST(request: Request) {
  const body = await request.json();
  const { customerEmail, customerName, subject, responseText, reference } = body;

  if (!customerEmail || !responseText) {
    return NextResponse.json({ error: 'Informations manquantes.' }, { status: 400 });
  }

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 500px; margin: 0 auto; color: #1a1a1a;">
      <h1 style="color: #D97706; font-weight: 300;">Twiza Mobility</h1>
      <p>Bonjour ${customerName || ''},</p>
      <p>Voici la r&eacute;ponse &agrave; votre demande${subject ? ` &laquo; ${subject} &raquo;` : ''} (r&eacute;f&eacute;rence ${reference || ''}) :</p>
      <div style="background:#f5f5f5; border-radius:8px; padding:16px; white-space:pre-line; margin:20px 0;">
        ${responseText}
      </div>
      <p style="color: #999; font-size: 12px; margin-top: 30px;">Support Twiza Mobility</p>
    </div>
  `;

  const result = await sendEmail({
    to: customerEmail,
    subject: `Re: ${subject || 'Votre demande'} (${reference || ''}) — Twiza Mobility`,
    html,
  });

  if (!result.success) {
    return NextResponse.json({ error: result.error }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}
