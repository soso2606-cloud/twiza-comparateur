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
      // IMPORTANT : tant que le domaine twizamobility.ma n'est pas verifie
      // dans Resend (onglet "Domains"), Resend n'autorise l'envoi qu'a
      // l'adresse email du compte Resend lui-meme (mode test). Une fois
      // le domaine ajoute et verifie, remplacer par :
      // 'Support Twiza <support@twizamobility.ma>'
      from: 'Support Twiza <onboarding@resend.dev>',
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
