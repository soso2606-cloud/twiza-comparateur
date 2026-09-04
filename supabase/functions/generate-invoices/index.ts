// Supabase Edge Function : generate-invoices
// Génère/complète UNE facture par agence par mois (subscription + commission combinés)
// À exécuter chaque jour via pg_cron : met à jour la facture du mois en cours au fil de l'eau,
// et calcule l'abonnement dégressif dès le 1er du mois.

import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const supabase = createClient(
  Deno.env.get("SUPABASE_URL")!,
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
);

const COMMISSION_PER_DAY = 30;
const TVA_RATE = 0.20;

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
    // 1) Taux d'abonnement dégressif selon parrainages actifs
    const { data: subscriptionRate } = await supabase.rpc("compute_subscription_rate", {
      p_agency_id: agency.id,
    });
    const subscriptionAmount = subscriptionRate ?? 150;

    // 2) Réservations commissionnables du mois : source = comparateur, non encore facturées
    const monthStart = periodMonth;
    const monthEnd = firstDayOfMonth(addMonths(now, 1));

    const { data: bookings, error: bookingsError } = await supabase
      .from("bookings")
      .select("id, vehicle_id, start_date, end_date")
      .eq("agency_id", agency.id)
      .eq("source", "comparateur")
      .gte("end_date", monthStart)
      .lt("end_date", monthEnd);

    if (bookingsError) {
      results.push({ agency: agency.id, error: bookingsError.message });
      continue;
    }

    const lineItems = (bookings ?? []).map((b) => {
      const days = rentalDays(b.start_date, b.end_date);
      return {
        description: `Commission véhicule ${b.vehicle_id} — ${days} jour(s)`,
        booking_id: b.id,
        quantity: days,
        unit_price: COMMISSION_PER_DAY,
        line_total: days * COMMISSION_PER_DAY,
      };
    });

    const commissionAmount = lineItems.reduce((sum, l) => sum + l.line_total, 0);
    const amountHt = subscriptionAmount + commissionAmount;
    const tvaAmount = round2(amountHt * TVA_RATE);
    const totalAmount = round2(amountHt + tvaAmount);

    // 3) Upsert : une seule facture par agence/mois (contrainte UNIQUE déjà en place)
    const { data: invoice, error: upsertError } = await supabase
      .from("invoices")
      .upsert(
        {
          agency_id: agency.id,
          period_month: periodMonth,
          subscription_amount: subscriptionAmount,
          commission_amount: commissionAmount,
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

    // 4) Remplace les lignes de détail (simple : on efface et on réinsère)
    await supabase.from("invoice_line_items").delete().eq("invoice_id", invoice.id);
    if (lineItems.length > 0) {
      await supabase
        .from("invoice_line_items")
        .insert(lineItems.map((l) => ({ ...l, invoice_id: invoice.id })));
    }

    results.push({
      agency: agency.id,
      invoice_number: invoice.invoice_number,
      subscriptionAmount,
      commissionAmount,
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

function rentalDays(start: string, end: string): number {
  const ms = new Date(end).getTime() - new Date(start).getTime();
  return Math.max(1, Math.round(ms / 86400000));
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}
