"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface Stats {
  total_agencies: number;
  active_agencies: number;
  locked_agencies: number;
  cancelled_agencies: number;
  mtd_revenue: number;
  overdue_count: number;
  overdue_amount: number;
}

interface AgencyRow {
  agency_id: string;
  agency_name: string;
  status: string;
  current_invoice_status: string | null;
  current_invoice_amount: number | null;
  total_unpaid: number;
  is_locked: boolean;
}

interface MonthlyFinancials {
  period_month: string;
  agencies_billed: number;
  total_subscription: number;
  total_commission: number;
  total_amount: number;
  total_paid: number;
  total_overdue: number;
}

interface NetworkRow {
  agency_id: string;
  agency_name: string;
  city: string | null;
  verified: boolean;
  total_vehicles: number;
  available_vehicles: number;
  rented_vehicles: number;
  pending_bookings: number;
  oldest_pending_days: number | null;
}

export function OverviewTab({
  onOpenAgency,
}: {
  onOpenAgency?: (agencyId: string) => void;
}) {
  const [stats, setStats] = useState<Stats | null>(null);
  const [agencies, setAgencies] = useState<AgencyRow[]>([]);
  const [network, setNetwork] = useState<NetworkRow[]>([]);
  const [monthly, setMonthly] = useState<MonthlyFinancials[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function loadData() {
    setLoading(true);
    setError(null);

    const [statsRes, agenciesRes, networkRes, monthlyRes] = await Promise.all([
      supabase.rpc("admin_dashboard_stats").single(),
      supabase.rpc("admin_agencies_overview"),
      supabase.rpc("admin_network_overview"),
      supabase.rpc("admin_monthly_financials"),
    ]);

    if (statsRes.error) {
      setError(statsRes.error.message);
    } else {
      setStats(statsRes.data as Stats);
    }

    if (agenciesRes.error) {
      setError(agenciesRes.error.message);
    } else {
      setAgencies((agenciesRes.data as AgencyRow[]) ?? []);
    }

    if (networkRes.error) {
      setError(networkRes.error.message);
    } else {
      setNetwork((networkRes.data as NetworkRow[]) ?? []);
    }

    // Le tableau financier consolidé n'est pas bloquant : une erreur dessus
    // (ex: fonction pas encore créée côté Supabase) ne doit pas casser tout
    // le reste du dashboard admin.
    if (!monthlyRes.error) {
      setMonthly((monthlyRes.data as MonthlyFinancials[]) ?? []);
    }

    setLoading(false);
  }

  useEffect(() => {
    loadData();
  }, []);

  async function handleToggleStatus(agencyId: string, currentStatus: string) {
    const newStatus = currentStatus === "active" ? "inactive" : "active";
    const { error } = await supabase
      .from("agencies")
      .update({ status: newStatus })
      .eq("id", agencyId);

    if (error) {
      alert("Erreur : " + error.message);
      return;
    }
    loadData();
  }

  async function handleClearOverdue(agencyId: string) {
    if (!confirm("Confirmer que la facture en retard a bien ete payee ?")) {
      return;
    }
    const { error } = await supabase.rpc("admin_clear_overdue", {
      p_agency_id: agencyId,
    });
    if (error) {
      alert("Erreur : " + error.message);
      return;
    }
    loadData();
  }

  if (loading) {
    return <div className="p-8 text-gray-500">Chargement du dashboard admin...</div>;
  }

  if (error) {
    return (
      <div className="p-8 text-red-400">
        Erreur : {error}
        <br />
        <span className="text-sm text-gray-500">
          V&eacute;rifiez que votre compte est bien dans la table admin_users.
        </span>
      </div>
    );
  }

  const lockedAgencies = agencies.filter((a) => a.is_locked);
  const cancelledAgencies = agencies.filter((a) => !a.is_locked && a.status === "cancelled");
  const activeAgencies = agencies.filter((a) => !a.is_locked && a.status === "active");
  const inactiveAgencies = agencies.filter((a) => !a.is_locked && a.status === "inactive");

  const networkTotals = network.reduce(
    (acc, r) => {
      acc.vehicles += r.total_vehicles;
      acc.available += r.available_vehicles;
      acc.rented += r.rented_vehicles;
      acc.pending += r.pending_bookings;
      return acc;
    },
    { vehicles: 0, available: 0, rented: 0, pending: 0 }
  );
  const slowestAgencies = [...network]
    .filter((r) => r.pending_bookings > 0)
    .sort((a, b) => (b.oldest_pending_days ?? 0) - (a.oldest_pending_days ?? 0));

  return (
    <div className="space-y-8">
      <div>
        <h3 className="mb-3 text-sm font-semibold text-white">Flotte du réseau</h3>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          <StatCard label="Agences dans le réseau" value={network.length} />
          <StatCard label="Véhicules au total" value={networkTotals.vehicles} />
          <StatCard label="Disponibles" value={networkTotals.available} color="text-green-400" />
          <StatCard label="Lou&eacute;s" value={networkTotals.rented} color="text-[#E3A93A]" />
        </div>
      </div>

      {slowestAgencies.length > 0 && (
        <div>
          <h3 className="mb-3 text-sm font-semibold text-white">
            R&eacute;servations en attente &mdash; agences &agrave; relancer
          </h3>
          <div className="bg-[#0A0C16] rounded-lg border border-amber-500/10 overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-white/5 text-gray-400 text-left">
                <tr>
                  <th className="p-3">Agence</th>
                  <th className="p-3">R&eacute;servations en attente</th>
                  <th className="p-3">La plus ancienne</th>
                </tr>
              </thead>
              <tbody>
                {slowestAgencies.map((r) => (
                  <tr key={r.agency_id} className="border-t border-amber-500/10">
                    <td className="p-3 font-medium text-white">{r.agency_name}</td>
                    <td className="p-3 text-amber-300">{r.pending_bookings}</td>
                    <td className="p-3 text-gray-300">
                      {r.oldest_pending_days === 0
                        ? "Aujourd'hui"
                        : `${r.oldest_pending_days} jour${(r.oldest_pending_days ?? 0) > 1 ? "s" : ""}`}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <div>
        <h3 className="mb-3 text-sm font-semibold text-white">D&eacute;tail par agence</h3>
        <div className="bg-[#0A0C16] rounded-lg border border-amber-500/10 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-white/5 text-gray-400 text-left">
              <tr>
                <th className="p-3">Agence</th>
                <th className="p-3">Ville</th>
                <th className="p-3">V&eacute;rifi&eacute;e</th>
                <th className="p-3">V&eacute;hicules</th>
                <th className="p-3">Disponibles</th>
                <th className="p-3">Lou&eacute;s</th>
                <th className="p-3">En attente</th>
              </tr>
            </thead>
            <tbody>
              {network.map((r) => (
                <tr key={r.agency_id} className="border-t border-amber-500/10">
                  <td className="p-3 font-medium text-white">
                    {onOpenAgency ? (
                      <button
                        onClick={() => onOpenAgency(r.agency_id)}
                        className="hover:text-amber-400 hover:underline"
                      >
                        {r.agency_name}
                      </button>
                    ) : (
                      r.agency_name
                    )}
                  </td>
                  <td className="p-3 text-gray-400">{r.city ?? "—"}</td>
                  <td className="p-3">
                    {r.verified ? (
                      <span className="rounded px-2 py-0.5 text-xs bg-green-500/20 text-green-300">
                        V&eacute;rifi&eacute;e
                      </span>
                    ) : (
                      <span className="text-gray-500">&mdash;</span>
                    )}
                  </td>
                  <td className="p-3 text-gray-300">{r.total_vehicles}</td>
                  <td className="p-3 text-green-400">{r.available_vehicles}</td>
                  <td className="p-3 text-[#E3A93A]">{r.rented_vehicles}</td>
                  <td className="p-3 text-gray-300">{r.pending_bookings}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    <Tabs defaultValue="active">
      <TabsList>
        <TabsTrigger value="active">
          Agences actives ({activeAgencies.length})
        </TabsTrigger>
        <TabsTrigger value="inactive">
          Agences d&eacute;sactiv&eacute;es ({inactiveAgencies.length})
        </TabsTrigger>
        <TabsTrigger value="locked">
          Agences bloqu&eacute;es ({lockedAgencies.length})
        </TabsTrigger>
        <TabsTrigger value="cancelled">
          Agences r&eacute;sili&eacute;es ({cancelledAgencies.length})
        </TabsTrigger>
        <TabsTrigger value="finances">Finances</TabsTrigger>
      </TabsList>

      <TabsContent value="active" className="mt-6">
        <AgencyList
          agencies={activeAgencies}
          showAmount={false}
          onToggleStatus={handleToggleStatus}
          onOpenAgency={onOpenAgency}
          emptyLabel="Aucune agence active pour le moment."
        />
      </TabsContent>

      <TabsContent value="inactive" className="mt-6">
        <AgencyList
          agencies={inactiveAgencies}
          showAmount={false}
          onToggleStatus={handleToggleStatus}
          onOpenAgency={onOpenAgency}
          emptyLabel="Aucune agence d&eacute;sactiv&eacute;e."
        />
      </TabsContent>

      <TabsContent value="locked" className="mt-6">
        <AgencyList
          agencies={lockedAgencies}
          showAmount={true}
          onToggleStatus={handleToggleStatus}
          onOpenAgency={onOpenAgency}
          onClearOverdue={handleClearOverdue}
          emptyLabel="Aucune agence bloqu&eacute;e."
        />
      </TabsContent>

      <TabsContent value="cancelled" className="mt-6">
        <AgencyList
          agencies={cancelledAgencies}
          showAmount={false}
          onToggleStatus={handleToggleStatus}
          onOpenAgency={onOpenAgency}
          emptyLabel="Aucune agence r&eacute;sili&eacute;e."
        />
      </TabsContent>

      <TabsContent value="finances" className="mt-6">
        <div className="mb-4 rounded-lg border border-amber-200 bg-amber-500/10 p-3 text-xs text-amber-300">
          Cet onglet contient des montants financiers &mdash; &eacute;vitez de le laisser
          ouvert si quelqu'un peut voir votre &eacute;cran.
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <StatCard label="Agences actives" value={stats?.active_agencies ?? 0} />
          <StatCard label="Agences bloqu&eacute;es" value={stats?.locked_agencies ?? 0} color="text-red-400" />
          <StatCard label="Agences r&eacute;sili&eacute;es" value={stats?.cancelled_agencies ?? 0} color="text-gray-500" />
          <StatCard
            label="CA du mois"
            value={`${(stats?.mtd_revenue ?? 0).toFixed(2)} MAD`}
            color="text-[#E3A93A]"
          />
          <StatCard label="Factures en retard" value={stats?.overdue_count ?? 0} color="text-red-400" />
          <StatCard
            label="Montant en retard"
            value={`${(stats?.overdue_amount ?? 0).toFixed(2)} MAD`}
            color="text-red-400"
          />
        </div>

        {monthly.length > 0 && (
          <div className="mb-8">
            <h3 className="mb-3 text-sm font-semibold text-white">
              Tableau financier consolid&eacute; &mdash; 12 derniers mois factur&eacute;s
            </h3>
            <div className="overflow-hidden rounded-lg border border-amber-500/10 bg-[#0A0C16]">
              <table className="w-full text-sm">
                <thead className="bg-white/5 text-left text-gray-400">
                  <tr>
                    <th className="p-3">Mois</th>
                    <th className="p-3">Agences factur&eacute;es</th>
                    <th className="p-3">Abonnements</th>
                    <th className="p-3">Commissions</th>
                    <th className="p-3">Total factur&eacute;</th>
                    <th className="p-3">Encaiss&eacute;</th>
                    <th className="p-3">Impay&eacute;</th>
                  </tr>
                </thead>
                <tbody>
                  {monthly.map((m) => (
                    <tr key={m.period_month} className="border-t border-amber-500/10">
                      <td className="p-3 font-medium text-white">
                        {new Date(m.period_month).toLocaleDateString("fr-FR", {
                          month: "long",
                          year: "numeric",
                        })}
                      </td>
                      <td className="p-3 text-gray-300">{m.agencies_billed}</td>
                      <td className="p-3 text-gray-300">
                        {m.total_subscription.toLocaleString("fr-FR")} MAD
                      </td>
                      <td className="p-3 text-gray-300">
                        {m.total_commission.toLocaleString("fr-FR")} MAD
                      </td>
                      <td className="p-3 font-medium text-white">
                        {m.total_amount.toLocaleString("fr-FR")} MAD
                      </td>
                      <td className="p-3 text-green-400">
                        {m.total_paid.toLocaleString("fr-FR")} MAD
                      </td>
                      <td className={`p-3 ${m.total_overdue > 0 ? "text-red-400 font-medium" : "text-gray-500"}`}>
                        {m.total_overdue.toLocaleString("fr-FR")} MAD
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        <AgencyList
          agencies={agencies}
          showAmount={true}
          onToggleStatus={handleToggleStatus}
          onOpenAgency={onOpenAgency}
          onClearOverdue={handleClearOverdue}
          emptyLabel="Aucune agence."
        />
      </TabsContent>
    </Tabs>
    </div>
  );
}

function AgencyList({
  agencies,
  showAmount,
  onToggleStatus,
  onClearOverdue,
  onOpenAgency,
  emptyLabel,
}: {
  agencies: AgencyRow[];
  showAmount: boolean;
  onToggleStatus: (agencyId: string, currentStatus: string) => void;
  onClearOverdue?: (agencyId: string) => void;
  onOpenAgency?: (agencyId: string) => void;
  emptyLabel: string;
}) {
  if (agencies.length === 0) {
    return (
      <div className="rounded-lg border border-amber-500/10 bg-[#0A0C16] p-6 text-center text-gray-500">
        {emptyLabel}
      </div>
    );
  }

  return (
    <div className="bg-[#0A0C16] rounded-lg border border-amber-500/10 overflow-hidden">
      <table className="w-full text-sm">
        <thead className="bg-white/5 text-gray-400 text-left">
          <tr>
            <th className="p-3">Agence</th>
            <th className="p-3">Statut</th>
            {showAmount && <th className="p-3">Paiement</th>}
            {showAmount && <th className="p-3">Total d&ucirc;</th>}
            <th className="p-3">Acc&egrave;s</th>
            <th className="p-3">Action</th>
          </tr>
        </thead>
        <tbody>
          {agencies.map((a) => (
            <tr key={a.agency_id} className="border-t border-amber-500/10">
              <td className="p-3 font-medium text-white">
                {onOpenAgency ? (
                  <button
                    onClick={() => onOpenAgency(a.agency_id)}
                    className="hover:text-amber-400 hover:underline"
                  >
                    {a.agency_name}
                  </button>
                ) : (
                  a.agency_name
                )}
              </td>
              <td className="p-3">
                <span
                  className={`px-2 py-1 rounded text-xs ${
                    a.status === "active"
                      ? "bg-green-500/20 text-green-300"
                      : a.status === "cancelled"
                      ? "bg-white/10 text-gray-500"
                      : "bg-amber-500/20 text-amber-300"
                  }`}
                >
                  {a.status}
                </span>
              </td>
              {showAmount && (
                <td className="p-3">
                  {a.total_unpaid > 0 ? (
                    <span className="rounded px-2 py-0.5 text-xs font-semibold bg-red-500/20 text-red-300">
                      Impay&eacute;
                    </span>
                  ) : (
                    <span className="rounded px-2 py-0.5 text-xs font-semibold bg-green-500/20 text-green-300">
                      Pay&eacute;
                    </span>
                  )}
                </td>
              )}
              {showAmount && (
                <td className={`p-3 ${a.total_unpaid > 0 ? "text-red-400 font-medium" : ""}`}>
                  {a.total_unpaid.toFixed(2)} MAD
                </td>
              )}
              <td className="p-3">
                {a.is_locked ? (
                  <span className="text-red-400">Bloqu&eacute;</span>
                ) : (
                  <span className="text-green-400">OK</span>
                )}
              </td>
              <td className="p-3">
                <div className="flex gap-2">
                  <button
                    onClick={() => onToggleStatus(a.agency_id, a.status)}
                    className="text-xs px-3 py-1 rounded border border-amber-500/20 text-gray-300 hover:bg-white/5 hover:text-amber-300"
                  >
                    {a.status === "active" ? "D\u00e9sactiver" : "Activer"}
                  </button>
                  {a.is_locked && onClearOverdue && (
                    <button
                      onClick={() => onClearOverdue(a.agency_id)}
                      className="text-xs px-3 py-1 rounded border border-green-600 text-green-300 hover:bg-green-500/10"
                    >
                      Marquer factures pay&eacute;es
                    </button>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function StatCard({
  label,
  value,
  color = "text-white",
}: {
  label: string;
  value: string | number;
  color?: string;
}) {
  return (
    <div className="bg-[#0A0C16] rounded-lg border border-amber-500/10 p-4">
      <div className="text-xs text-gray-500 mb-1">{label}</div>
      <div className={`text-xl font-bold ${color}`}>{value}</div>
    </div>
  );
}
