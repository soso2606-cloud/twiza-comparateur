// Petit outil pour envoyer des emails via Resend, sans dependance npm supplementaire
// (appel direct a leur API avec fetch).

export async function sendEmail({
  to,
  subject,
  html,
  attachments,
}: {
  to: string;
  subject: string;
  html: string;
  // Pieces jointes optionnelles (ex : PDF des conditions de reservation).
  // "content" doit etre le fichier encode en base64 (sans le prefixe
  // "data:...;base64,").
  attachments?: { filename: string; content: string }[];
}): Promise<{ success: boolean; error?: string }> {
  const apiKey = process.env.RESEND_API_KEY;

  if (!apiKey) {
    console.error('RESEND_API_KEY manquante dans les variables d\'environnement.');
    return { success: false, error: 'Configuration email manquante.' };
  }

  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      // Domaine twizamobility.com verifie dans Resend (onglet "Domains").
      from: 'Twiza Mobility <contact@twizamobility.com>',
      to: [to],
      subject,
      html,
      ...(attachments && attachments.length > 0 ? { attachments } : {}),
    }),
  });

  if (!response.ok) {
    const errorBody = await response.text();
    console.error('Erreur Resend:', errorBody);
    return { success: false, error: errorBody };
  }

  return { success: true };
}
