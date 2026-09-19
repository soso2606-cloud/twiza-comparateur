import { NextResponse } from 'next/server';

// Filtre IA sur les avis clients avant publication. Nécessite la même
// variable d'environnement ANTHROPIC_API_KEY que Maitre pour le SAV.
// Ne remplace pas la décision humaine : l'admin reste seul à publier ou
// refuser, cette route donne juste un avis ("ok" ou "à vérifier" + raison).

const MODEL = process.env.MAITRE_MODEL || 'claude-haiku-4-5-20251001';

const SYSTEM_PROMPT = `Tu vérifies des avis clients avant publication sur Twiza Mobility,
une plateforme marocaine de location de véhicules entre agences.

Analyse le commentaire fourni et réponds UNIQUEMENT avec un objet JSON de
cette forme exacte, sans aucun texte autour :
{"verdict": "ok", "reason": "..."}
ou
{"verdict": "a_verifier", "reason": "..."}

Marque "a_verifier" si le commentaire contient : insultes ou langage
grossier, propos discriminatoires ou haineux, données personnelles
(numéro de téléphone, adresse, plaque d'immatriculation, nom complet d'un
tiers), diffamation non étayée, spam ou contenu hors-sujet, ou toute
menace. Sinon, marque "ok". "reason" est une phrase courte en français
expliquant le verdict.`;

export async function POST(request: Request) {
  const apiKey = process.env.ANTHROPIC_API_KEY;

  if (!apiKey) {
    return NextResponse.json(
      { error: "Maitre n'est pas encore configuré (clé API manquante)." },
      { status: 503 }
    );
  }

  const body = await request.json();
  const { comment, rating } = body;

  if (!comment) {
    return NextResponse.json({ verdict: 'ok', reason: 'Avis sans commentaire texte.' });
  }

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
        max_tokens: 200,
        system: SYSTEM_PROMPT,
        messages: [
          { role: 'user', content: `Note : ${rating ?? '?'}/5\nCommentaire : """${comment}"""` },
        ],
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      console.error('Erreur Maitre avis (Anthropic):', errText);
      return NextResponse.json({ error: 'Maitre a rencontré une erreur.' }, { status: 500 });
    }

    const data = await response.json();
    const raw = data?.content?.[0]?.text?.trim() || '{}';

    let parsed: { verdict?: string; reason?: string } = {};
    try {
      parsed = JSON.parse(raw);
    } catch {
      parsed = { verdict: 'a_verifier', reason: 'Réponse de Maitre illisible, vérification manuelle recommandée.' };
    }

    return NextResponse.json({
      verdict: parsed.verdict === 'ok' ? 'ok' : 'a_verifier',
      reason: parsed.reason || '',
    });
  } catch (err) {
    console.error('Erreur Maitre avis (fetch):', err);
    return NextResponse.json({ error: 'Maitre est injoignable pour le moment.' }, { status: 500 });
  }
}
