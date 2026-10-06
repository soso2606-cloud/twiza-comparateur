// Supabase Edge Function : generate-invoices
// Génère/complète UNE facture par agence par mois (abonnement uniquement —
// Twiza ne prend AUCUNE commission sur le prix de la location : cet argent
// va entièrement à l'agence, sans jamais transiter par Twiza).
// Abonnement fixe : 99 DH/mois, premier mois offert. Pas de réduction par
// parrainage (compute_subscription_rate n'est plus utilisée).
// À exécuter chaque jour via pg_cron : met à jour la facture du mois en cours au fil de l'eau.

import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const supabase = createClient(
  Deno.env.get("SUPABASE_URL")!,
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
);

const TVA_RATE = 0.20;
const DAYS_PER_MONTH = 30;
const SUBSCRIPTION_AMOUNT = 99;

Deno.serve(async (_req) => {
  const now = new Date();
  const periodMonth = firstDayOfMonth(now); // ex: '2026-09-01'
  const dueDate = firstDayOfMonth(addMonths(now, 1)); // échéance : début du mois suivant

  const { data: agencies, error: agenciesError } = await supabase
    .from("agencies")
    .select("id");

  if (agenciesError) {
    return new Response(agenciesError.message, { status: 500 });
  }

  const results = [];

  for (const agency of agencies) {
    // 1) Abonnement fixe de 99 DH/mois (pas de réduction par parrainage).
    const subscriptionAmount = SUBSCRIPTION_AMOUNT;

    // 2) Premier mois offert : si l'agence n'a encore aucune facture avant
    // ce mois, l'abonnement de ce mois est gratuit.
    const { data: existingInvoice } = await supabase
      .from("invoices")
      .select("id, credit_days_applied")
      .eq("agency_id", agency.id)
      .eq("period_month", periodMonth)
      .maybeSingle();

    let isFirstMonth = false;
    if (!existingInvoice) {
      const { count: priorInvoicesCount } = await supabase
        .from("invoices")
        .select("id", { count: "exact", head: true })
        .eq("agency_id", agency.id)
        .lt("period_month", periodMonth);
      isFirstMonth = (priorInvoicesCount ?? 0) === 0;
    }

    // 3) Crédit "client non présenté" : si une facture existe déjà pour ce
    // mois, on garde le crédit déjà figé dessus (on ne le recalcule pas
    // chaque jour). Sinon, c'est la création de la facture du mois : on
    // consomme le crédit accumulé par l'agence (credit_days) et on le
    // remet à zéro, une seule fois.
    let creditDaysApplied = existingInvoice?.credit_days_applied ?? 0;

    if (!existingInvoice) {
      const { data: agencyRow } = await supabase
        .from("agencies")
        .select("credit_days")
        .eq("id", agency.id)
        .single();
      creditDaysApplied = agencyRow?.credit_days ?? 0;
      if (creditDaysApplied > 0) {
        await supabase.from("agencies").update({ credit_days: 0 }).eq("id", agency.id);
      }
    }

    const subscriptionDiscount = round2(
      (subscriptionAmount / DAYS_PER_MONTH) * Math.min(creditDaysApplied, DAYS_PER_MONTH)
    );
    const subscriptionAmountFinal = isFirstMonth
      ? 0
      : Math.max(round2(subscriptionAmount - subscriptionDiscount), 0);

    // 3) Pas de commission : le prix de la location reste entièrement à
    // l'agence. La seule ligne facturée est l'abonnement mensuel.
    const commissionAmount = 0;
    const amountHt = subscriptionAmountFinal + commissionAmount;
    const tvaAmount = round2(amountHt * TVA_RATE);
    const totalAmount = round2(amountHt + tvaAmount);

    // 4) Upsert : une seule facture par agence/mois (contrainte UNIQUE déjà en place)
    const { data: invoice, error: upsertError } = await supabase
      .from("invoices")
      .upsert(
        {
          agency_id: agency.id,
          period_month: periodMonth,
          subscription_amount: subscriptionAmountFinal,
          commission_amount: commissionAmount,
          credit_days_applied: creditDaysApplied,
          tva_amount: tvaAmount,
          total_amount: totalAmount,
          due_date: dueDate,
          status: totalAmount === 0 ? "paid" : "pending",
        },
        { onConflict: "agency_id,period_month" }
      )
      .select()
      .single();

    if (upsertError) {
      results.push({ agency: agency.id, error: upsertError.message });
      continue;
    }

    // 5) Ligne de détail unique (abonnement) — remplace l'ancienne liste de
    // lignes de commission par véhicule/jour, qui n'existe plus.
    await supabase.from("invoice_line_items").delete().eq("invoice_id", invoice.id);
    const lineItems = [
      {
        description: isFirstMonth
          ? "Abonnement mensuel Twiza (1er mois offert)"
          : creditDaysApplied > 0
          ? `Abonnement mensuel Twiza (crédit de ${creditDaysApplied} jour(s) appliqué)`
          : "Abonnement mensuel Twiza",
        booking_id: null,
        quantity: 1,
        unit_price: subscriptionAmountFinal,
        line_total: subscriptionAmountFinal,
      },
    ];
    await supabase
      .from("invoice_line_items")
      .insert(lineItems.map((l) => ({ ...l, invoice_id: invoice.id })));

    results.push({
      agency: agency.id,
      invoice_number: invoice.invoice_number,
      subscriptionAmount: subscriptionAmountFinal,
      creditDaysApplied,
      totalAmount,
    });
  }

  return new Response(JSON.stringify({ period: periodMonth, count: results.length, results }), {
    headers: { "Content-Type": "application/json" },
  });
});

function firstDayOfMonth(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-01`;
}

function addMonths(d: Date, n: number): Date {
  return new Date(d.getFullYear(), d.getMonth() + n, 1);
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}
