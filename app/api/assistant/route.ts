import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
const ANTHROPIC_API_KEY = process.env.ANTHROPIC_API_KEY!;

const SYSTEM_CONTEXT = `Tu es l'assistant interne du dashboard administrateur de Twiza Mobility,
une plateforme marocaine de comparaison et mise en relation pour la location de voitures.

Contexte business essentiel :
- Twiza n'est PAS une agence de location : c'est un intermediaire pur entre agences
  independantes verifiees et clients.
- Commission : 30 MAD par jour de location, uniquement sur les reservations confirmees
  venues du comparateur (pas sur les reservations directes des agences).
- Le paiement en ligne n'existe pas encore : le client paie l'agence directement.
- Une reservation passe par : en attente -> confirmee (par l'agence) ou annulee.
- Le SAV (support_tickets) a des statuts : ouvert, en_cours, resolu.

Ton role : tu geres l'ensemble du suivi administratif de Twiza pour l'administrateur
(une seule personne, Clean Concept26 / Twiza Mobility). Tu as acces en direct aux
statistiques generales, aux agences (statuts, finances), aux documents en attente
de verification, aux signalements liste noire en attente, aux tickets SAV et aux
reservations. Aide-le a repondre aux tickets, a decider quoi verifier/valider en
priorite, et a analyser les tendances. Reponds TOUJOURS dans la meme langue que
le message de l'utilisateur (francais, anglais, espagnol, arabe, peu importe la
langue utilisee) -- jamais une langue fixe. Sois concis et direct. Tu ne peux pas agir directement sur la base de donnees toi-meme
(pas de bouton "valider" a ta disposition) : tu conseilles, l'administrateur agit.`;

export async function POST(req: NextRequest) {
  try {
    const { message, history, accessToken } = await req.json();

    if (!accessToken) {
      return NextResponse.json({ error: 'Non authentifi\u00e9.' }, { status: 401 });
    }

    // Le client passe son propre token de session : on verifie qu'il
    // est bien admin avec les memes regles que le reste du dashboard,
    // sans avoir besoin d'une cle service-role separee.
    const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      global: { headers: { Authorization: `Bearer ${accessToken}` } },
    });

    const [ticketsRes, bookingsRes, statsRes, agenciesRes, verificationRes, blacklistRes] =
      await Promise.all([
        supabase.rpc('admin_support_tickets'),
        supabase.rpc('admin_all_bookings'),
        supabase.rpc('admin_dashboard_stats').single(),
        supabase.rpc('admin_agencies_overview'),
        supabase.rpc('admin_verification_overview'),
        supabase.rpc('admin_pending_blacklist'),
      ]);

    if (ticketsRes.error || bookingsRes.error) {
      return NextResponse.json(
        { error: 'Acc\u00e8s refus\u00e9 : compte non-administrateur ou session expir\u00e9e.' },
        { status: 403 }
      );
    }

    const tickets = (ticketsRes.data ?? []).slice(0, 30);
    const bookings = (bookingsRes.data ?? []).slice(0, 50);
    const stats = statsRes.data ?? null;
    const agencies = (agenciesRes.data ?? []).slice(0, 50);
    const verifications = (verificationRes.data ?? []).slice(0, 30);
    const blacklist = (blacklistRes.data ?? []).slice(0, 30);

    const dataContext = `
DONNEES ACTUELLES (extrait) :

Statistiques generales du dashboard :
${JSON.stringify(stats, null, 2)}

Agences (vue d'ensemble, statuts, finances) :
${JSON.stringify(agencies, null, 2)}

Documents d'agences en attente de verification :
${JSON.stringify(verifications, null, 2)}

Signalements liste noire en attente de validation :
${JSON.stringify(blacklist, null, 2)}

Tickets SAV recents (${tickets.length}) :
${JSON.stringify(tickets, null, 2)}

Reservations recentes (${bookings.length}) :
${JSON.stringify(bookings, null, 2)}
`;

    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-6',
        max_tokens: 1024,
        system: SYSTEM_CONTEXT + '\n\n' + dataContext,
        messages: [...(history ?? []), { role: 'user', content: message }],
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      return NextResponse.json(
        { error: data?.error?.message ?? 'Erreur de l\u2019assistant.' },
        { status: 500 }
      );
    }

    const text = (data.content ?? [])
      .filter((block: { type: string }) => block.type === 'text')
      .map((block: { text: string }) => block.text)
      .join('\n');

    return NextResponse.json({ reply: text });
  } catch (err) {
    return NextResponse.json({ error: 'Erreur serveur.' }, { status: 500 });
  }
}