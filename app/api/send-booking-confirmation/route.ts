import { NextResponse } from 'next/server';
import { sendEmail } from '@/lib/resend';

export async function POST(request: Request) {
  const body = await request.json();
  const { customerEmail, customerName, agencyName, startDate, endDate, totalPrice, confirmationCode } = body;

  if (!customerEmail || !customerName) {
    return NextResponse.json({ error: 'Informations manquantes.' }, { status: 400 });
  }

  const codeBlock = confirmationCode
    ? `
      <div style="background:#fff8ec; border:1px solid #D97706; border-radius:8px; padding:16px; margin:20px 0; text-align:center;">
        <p style="margin:0 0 8px 0; color:#92600a; font-size:12px; text-transform:uppercase; letter-spacing:1px;">Votre code de confirmation</p>
        <p style="margin:0; font-size:28px; font-weight:bold; letter-spacing:4px; color:#1a1a1a;">${confirmationCode}</p>
        <p style="margin:8px 0 0 0; color:#92600a; font-size:12px;">À donner à l'agence lors de la remise du véhicule.</p>
      </div>
    `
    : '';

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 500px; margin: 0 auto; color: #1a1a1a;">
      <h1 style="color: #D97706; font-weight: 300;">Twiza Mobility</h1>
      <p>Bonjour ${customerName},</p>
      <p>Votre paiement a bien &eacute;t&eacute; enregistr&eacute; et votre demande de r&eacute;servation transmise &agrave; l'agence.</p>
      <table style="width: 100%; border-collapse: collapse; margin: 20px 0;">
        <tr><td style="padding: 8px 0; color: #666;">Agence</td><td style="padding: 8px 0; font-weight: bold;">${agencyName ?? ''}</td></tr>
        <tr><td style="padding: 8px 0; color: #666;">Du</td><td style="padding: 8px 0; font-weight: bold;">${startDate ?? ''}</td></tr>
        <tr><td style="padding: 8px 0; color: #666;">Au</td><td style="padding: 8px 0; font-weight: bold;">${endDate ?? ''}</td></tr>
        <tr><td style="padding: 8px 0; color: #666;">Prix total</td><td style="padding: 8px 0; font-weight: bold;">${totalPrice ?? ''} MAD</td></tr>
      </table>
      ${codeBlock}
      <p>L'agence va confirmer votre r&eacute;servation prochainement. Vous recevrez un message d&egrave;s que ce sera fait. Le montant reste bloqu&eacute; en s&eacute;curit&eacute; jusqu'&agrave; la remise du v&eacute;hicule.</p>
      <p style="color: #999; font-size: 12px; margin-top: 30px;">Support Twiza Mobility</p>
    </div>
  `;

  const result = await sendEmail({
    to: customerEmail,
    subject: 'Confirmation de paiement — Twiza Mobility',
    html,
  });

  if (!result.success) {
    return NextResponse.json({ error: result.error }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}
