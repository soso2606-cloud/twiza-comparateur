'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '@/lib/supabaseClient';
import { Button } from '@/components/ui/button';
import {
  LayoutDashboard,
  ClipboardList,
  BadgeCheck,
  ShieldAlert,
  LifeBuoy,
  Bot,
  ShoppingBag,
  Star,
  AlertTriangle,
  Briefcase,
  Sparkles,
  Wallet,
} from 'lucide-react';
import { OverviewTab } from './components/OverviewTab';
import { AdminBookingsTab } from './components/AdminBookingsTab';
import { AgencyVerificationTab } from './components/AgencyVerificationTab';
import { BlacklistValidationTab } from './components/BlacklistValidationTab';
import { SupportTab } from './components/SupportTab';
import { AssistantTab } from './components/AssistantTab';
import { AdminMarketplaceTab } from './components/AdminMarketplaceTab';
import { AdminReviewsTab } from './components/AdminReviewsTab';
import { AdminDisputesTab } from './components/AdminDisputesTab';
import { AdminCareersTab } from './components/AdminCareersTab';
import { AdminMaitreJournalTab } from './components/AdminMaitreJournalTab';
import { AdminWalletTab } from './components/AdminWalletTab';
import { AdminGlobalSearch } from './components/AdminGlobalSearch';
import { AgencyDetailModal } from './components/AgencyDetailModal';

export default function AdminDashboard() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [authorized, setAuthorized] = useState(false);
  const [accessError, setAccessError] = useState<string | null>(null);
  const [role, setRole] = useState<'admin' | 'agent_sav'>('admin');
  const [activeTab, setActiveTab] = useState('overview');
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [detailAgencyId, setDetailAgencyId] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        router.push('/agence/connexion');
        return;
      }

      const { data: adminRow, error: adminError } = await supabase
        .from('admin_users')
        .select('user_id')
        .eq('user_id', user.id)
        .maybeSingle();

      if (adminError) {
        setAccessError(
          `Erreur technique lors de la vérification admin : ${adminError.message} (compte connecté : ${user.email ?? user.id})`
        );
        setLoading(false);
        return;
      }

      if (!adminRow) {
        setAccessError(
          `Ce compte (${user.email ?? user.id}) n'est pas reconnu comme administrateur.`
        );
        setLoading(false);
        return;
      }

      // Le rôle (admin / agent_sav) est lu séparément et sans bloquer :
      // si la colonne "role" n'existe pas encore (SQL pas encore exécuté),
      // on considère simplement le compte comme admin complet par défaut.
      try {
        const { data: roleRow } = await supabase
          .from('admin_users')
          .select('role')
          .eq('user_id', user.id)
          .maybeSingle();
        const resolvedRole = roleRow?.role === 'agent_sav' ? 'agent_sav' : 'admin';
        setRole(resolvedRole);
        if (resolvedRole === 'agent_sav') {
          setActiveTab('support');
        }
      } catch {
        setRole('admin');
      }

      setAuthorized(true);
      setLoading(false);
    })();
  }, [router]);

  // Badges de notification sur les onglets : combien d'éléments attendent
  // une action admin (vérifications, avis, litiges, candidatures...).
  useEffect(() => {
    if (!authorized || role !== 'admin') return;

    async function loadCounts() {
      const { data, error } = await supabase.rpc('admin_notification_counts').single();
      if (!error && data) {
        const d = data as Record<string, number>;
        setCounts({
          verification: d.verification_pending ?? 0,
          marketplace: d.marketplace_pending ?? 0,
          avis: d.avis_pending ?? 0,
          litiges: d.litiges_ouverts ?? 0,
          carrieres: d.carrieres_nouvelles ?? 0,
          blacklist: d.blacklist_pending ?? 0,
          support: d.support_ouverts ?? 0,
        });
      }
    }

    loadCounts();
    const interval = setInterval(loadCounts, 60000);
    return () => clearInterval(interval);
  }, [authorized, role]);

  async function handleLogout() {
    await supabase.auth.signOut();
    router.push('/agence/connexion');
  }

  const allTabs = [
    { id: 'overview', label: "Vue d'ensemble", icon: LayoutDashboard },
    { id: 'reservations', label: 'Réservations', icon: ClipboardList },
    { id: 'finances', label: 'Finances', icon: Wallet },
    { id: 'verification', label: 'Vérification Agences', icon: BadgeCheck },
    { id: 'marketplace', label: 'Marketplace', icon: ShoppingBag },
    { id: 'avis', label: 'Avis clients', icon: Star },
    { id: 'litiges', label: 'Litiges', icon: AlertTriangle },
    { id: 'carrieres', label: 'Recrutement', icon: Briefcase },
    { id: 'blacklist', label: 'Validation Blacklist', icon: ShieldAlert },
    { id: 'support', label: 'Support', icon: LifeBuoy },
    { id: 'maitre', label: 'Journal Maitre', icon: Sparkles },
    { id: 'assistant', label: 'Assistant IA', icon: Bot },
  ];

  // Un agent SAV n'a accès qu'au Support — tout le reste (finances,
  // vérification, blacklist...) reste réservé aux comptes admin complets.
  const tabs = role === 'agent_sav' ? allTabs.filter((t) => t.id === 'support') : allTabs;

  const navTriggerClass = (active: boolean) =>
    `flex items-center gap-1.5 rounded-md px-3 py-2 text-sm font-medium transition outline-none whitespace-nowrap ${
      active
        ? 'bg-gradient-to-r from-amber-500/20 to-amber-600/20 text-amber-300 shadow-[0_0_15px_rgba(245,158,11,0.35)]'
        : 'text-gray-300 hover:bg-white/5 hover:text-amber-300'
    }`;

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#05060A]">
        <p className="text-white/70">Chargement…</p>
      </div>
    );
  }

  if (!authorized) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-[#05060A] px-6 text-center">
        <p className="max-w-md text-red-400">{accessError}</p>
        <Button
          variant="outline"
          onClick={() => router.push('/agence/tableau-de-bord')}
          className="border-amber-500/20 bg-transparent text-gray-300 hover:bg-white/5 hover:text-amber-300"
        >
          Retourner à mon dashboard agence
        </Button>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#05060A]">
      <header className="sticky top-0 z-40 border-b border-amber-500/10 bg-[#0A0C16]/95 backdrop-blur-xl">
        <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-3">
          <div className="flex shrink-0 flex-col items-start text-left">
            <span className="text-base font-bold text-amber-400">Twiza Mobility</span>
            <span className="text-xs text-gray-500">Administration</span>
          </div>

          <nav className="flex flex-wrap items-center gap-1">
            {tabs.map((tabItem) => {
              const count = counts[tabItem.id] ?? 0;
              return (
                <button
                  key={tabItem.id}
                  onClick={() => setActiveTab(tabItem.id)}
                  className={navTriggerClass(activeTab === tabItem.id)}
                >
                  <tabItem.icon className="h-4 w-4" /> {tabItem.label}
                  {count > 0 && (
                    <span className="ml-0.5 flex h-4 min-w-[1rem] items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
                      {count > 99 ? '99+' : count}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          <div className="flex shrink-0 items-center gap-3">
            {role === 'admin' && (
              <AdminGlobalSearch onNavigate={setActiveTab} onOpenAgency={setDetailAgencyId} />
            )}
            <Link
              href="/agence/tableau-de-bord"
              className="hidden rounded-md border border-amber-500/30 bg-amber-500/10 px-3 py-1.5 text-sm font-medium text-amber-300 hover:bg-amber-500/20 lg:block"
            >
              Mon agence
            </Link>
            <Button
              variant="outline"
              onClick={handleLogout}
              className="border-amber-500/20 bg-transparent text-gray-400 hover:bg-white/5 hover:text-amber-300"
            >
              Déconnexion
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-7xl flex-1 px-6 py-8">
        <h1 className="mb-6 text-2xl font-light text-amber-400">
          {tabs.find((t) => t.id === activeTab)?.label}
        </h1>

        <div className="rounded-xl border border-amber-500/10 bg-gradient-to-br from-gray-900 to-gray-950 p-6">
          {activeTab === 'overview' && <OverviewTab onOpenAgency={setDetailAgencyId} />}
          {activeTab === 'reservations' && <AdminBookingsTab />}
          {activeTab === 'finances' && <AdminWalletTab />}
          {activeTab === 'verification' && <AgencyVerificationTab />}
          {activeTab === 'marketplace' && <AdminMarketplaceTab />}
          {activeTab === 'avis' && <AdminReviewsTab />}
          {activeTab === 'litiges' && <AdminDisputesTab />}
          {activeTab === 'carrieres' && <AdminCareersTab />}
          {activeTab === 'blacklist' && <BlacklistValidationTab />}
          {activeTab === 'support' && <SupportTab />}
          {activeTab === 'maitre' && <AdminMaitreJournalTab />}
          {activeTab === 'assistant' && <AssistantTab />}
        </div>
      </main>

      {detailAgencyId && (
        <AgencyDetailModal agencyId={detailAgencyId} onClose={() => setDetailAgencyId(null)} />
      )}

      <footer className="border-t border-amber-500/10 px-8 py-6 text-center text-xs text-gray-500">
        <div className="flex flex-wrap items-center justify-center gap-4">
          <Link href="/conditions-generales" className="hover:text-amber-300">CGV</Link>
          <span>&middot;</span>
          <Link href="/politique-confidentialite" className="hover:text-amber-300">Politique de confidentialité</Link>
          <span>&middot;</span>
          <Link href="/agence/support" className="hover:text-amber-300">Support</Link>
        </div>
        <p className="mt-2">&copy; {new Date().getFullYear()} Twiza Mobility</p>
      </footer>
    </div>
  );
}
