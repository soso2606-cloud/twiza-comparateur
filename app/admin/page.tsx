"use client";export const dynamic = 'force-dynamic';

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";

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

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [agencies, setAgencies] = useState<AgencyRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function loadData() {
    setLoading(true);
    setError(null);

    const [statsRes, agenciesRes] = await Promise.all([
      supabase.rpc("admin_dashboard_stats").single(),
      supabase.rpc("admin_agencies_overview"),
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

  if (loading) {
    return <div className="p-8 text-stone-500">Chargement du dashboard admin...</div>;
  }

  if (error) {
    return (
      <div className="p-8 text-red-600">
        Erreur : {error}
        <br />
        <span className="text-sm text-stone-500">
          Vérifiez que votre compte est bien dans la table admin_users.
        </span>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <h1 className="text-2xl font-bold text-[#1F3A2E] mb-6">Dashboard Administrateur</h1>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <StatCard label="Agences actives" value={stats?.active_agencies ?? 0} />
        <StatCard label="Agences bloquées" value={stats?.locked_agencies ?? 0} color="text-red-600" />
        <StatCard label="Agences résiliées" value={stats?.cancelled_agencies ?? 0} color="text-stone-500" />
        <StatCard
          label="CA du mois"
          value={`${(stats?.mtd_revenue ?? 0).toFixed(2)} MAD`}
          color="text-[#E3A93A]"
        />
        <StatCard label="Factures en retard" value={stats?.overdue_count ?? 0} color="text-red-600" />
        <StatCard
          label="Montant en retard"
          value={`${(stats?.overdue_amount ?? 0).toFixed(2)} MAD`}
          color="text-red-600"
        />
      </div>

      <div className="bg-white rounded-lg border border-stone-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-stone-50 text-stone-600 text-left">
            <tr>
              <th className="p-3">Agence</th>
              <th className="p-3">Statut</th>
              <th className="p-3">Facture du mois</th>
              <th className="p-3">Total dû</th>
              <th className="p-3">Accès</th>
              <th className="p-3">Action</th>
            </tr>
          </thead>
          <tbody>
            {agencies.map((a) => (
              <tr key={a.agency_id} className="border-t border-stone-100">
                <td className="p-3 font-medium">{a.agency_name}</td>
                <td className="p-3">
                  <span
                    className={`px-2 py-1 rounded text-xs ${
                      a.status === "active"
                        ? "bg-green-100 text-green-700"
                        : a.status === "cancelled"
                        ? "bg-stone-100 text-stone-500"
                        : "bg-yellow-100 text-yellow-700"
                    }`}
                  >
                    {a.status}
                  </span>
                </td>
                <td className="p-3">
                  {a.current_invoice_amount != null
                    ? `${a.current_invoice_amount.toFixed(2)} MAD (${a.current_invoice_status})`
                    : "-"}
                </td>
                <td className={`p-3 ${a.total_unpaid > 0 ? "text-red-600 font-medium" : ""}`}>
                  {a.total_unpaid.toFixed(2)} MAD
                </td>
                <td className="p-3">
                  {a.is_locked ? (
                    <span className="text-red-600">Bloqué</span>
                  ) : (
                    <span className="text-green-600">OK</span>
                  )}
                </td>
                <td className="p-3">
                  <button
                    onClick={() => handleToggleStatus(a.agency_id, a.status)}
                    className="text-xs px-3 py-1 rounded border border-stone-300 hover:bg-stone-50"
                  >
                    {a.status === "active" ? "Désactiver" : "Activer"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function StatCard({
  label,
  value,
  color = "text-[#1F3A2E]",
}: {
  label: string;
  value: string | number;
  color?: string;
}) {
  return (
    <div className="bg-white rounded-lg border border-stone-200 p-4">
      <div className="text-xs text-stone-500 mb-1">{label}</div>
      <div className={`text-xl font-bold ${color}`}>{value}</div>
    </div>
  );
}