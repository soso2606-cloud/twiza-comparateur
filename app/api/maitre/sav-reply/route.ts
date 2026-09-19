import { NextResponse } from 'next/server';

// Cette route appelle Maitre (l'assistant IA) pour rédiger un brouillon de
// réponse à un ticket SAV. Elle nécessite la variable d'environnement
// ANTHROPIC_API_KEY (clé API Anthropic/Claude) sur Vercel.
//
// Tant que cette clé n'est pas configurée, la route répond avec une erreur
// claire au lieu de planter — le reste du site continue de fonctionner
// normalement.

const MODEL = process.env.MAITRE_MODEL || 'claude-haiku-4-5-20251001';

const SYSTEM_PROMPT = `Tu es "Maitre", l'assistant qui aide l'équipe support de Twiza Mobility
(une plateforme marocaine de comparaison et location de véhicules entre agences
indépendantes) à répondre aux tickets du service client.

Rédige un brouillon de réponse en français, à destination du client qui a
ouvert le ticket. Ton : professionnel, chaleureux, direct, sans jargon.
Signe toujours "L'équipe Support Twiza".

Règles :
- Ne jamais inventer d'information (numéro de dossier, remboursement, délai
  précis) que tu ne connais pas à partir du message du ticket.
- Si le ticket concerne un litige entre client et agence, reste neutre,
  confirme la prise en charge, explique qu'une vérification est en cours.
- Réponse courte (5 à 10 lignes maximum), pas de markdown, texte brut prêt
  à être envoyé tel quel ou modifié par un humain avant envoi.`;

export async function POST(request: Request) {
  const apiKey = process.env.ANTHROPIC_API_KEY;

  if (!apiKey) {
    return NextResponse.json(
      { error: "Maitre n'est pas encore configuré (clé API manquante)." },
      { status: 503 }
    );
  }

  const body = await request.json();
  const { subject, message, contactName, category } = body;

  if (!message) {
    return NextResponse.json({ error: 'Message du ticket manquant.' }, { status: 400 });
  }

  const userPrompt = `Nouveau ticket support :
- Nom du contact : ${contactName || 'inconnu'}
- Catégorie : ${category || 'general'}
- Sujet : ${subject || '(sans sujet)'}
- Message du client : """${message}"""

Rédige le brouillon de réponse.`;

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        model: MODEL,
        max_tokens: 500,
        system: SYSTEM_PROMPT,
        messages: [{ role: 'user', content: userPrompt }],
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      console.error('Erreur Maitre (Anthropic):', errText);
      return NextResponse.json({ error: 'Maitre a rencontré une erreur.' }, { status: 500 });
    }

    const data = await response.json();
    const text = data?.content?.[0]?.text?.trim() || '';

    return NextResponse.json({ draft: text });
  } catch (err) {
    console.error('Erreur Maitre (fetch):', err);
    return NextResponse.json({ error: 'Maitre est injoignable pour le moment.' }, { status: 500 });
  }
}
