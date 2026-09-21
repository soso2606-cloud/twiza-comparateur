"use client";

import { useEffect, useState, useCallback, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { Document, Page, Text, View, StyleSheet, pdf } from "@react-pdf/renderer";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import { VerificationTab } from "./components/VerificationTab";
import {
  Car,
  Wrench,
  Handshake,
  MapPin,
  ClipboardList,
  CalendarDays,
  Building2,
  Star,
  ShieldAlert,
  IdCard,
  Gift,
  AlertTriangle,
  Receipt,
  FileWarning,
  FolderOpen,
  BadgeCheck,
  Users,
  BarChart3,
  TrendingUp,
  FileSpreadsheet,
  Clock,
  CheckCircle2,
  XCircle,
  UserCircle,
  ChevronDown,
  Menu as MenuIcon,
  ArrowLeft,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

type Agency = {
  id: string;
  owner_id: string;
  name: string;
  city: string;
  phone: string | null;
  verified: boolean;
};

type Vehicle = {
  id: string;
  agency_id: string;
  brand: string;
  model: string;
  year: number;
  plate: string;
  category: string;
  transmission: string;
  fuel: string;
  seats: number;
  price_per_day: number;
  deposit: number;
  status: string;
  photos: string[];
};

type Booking = {
  id: string;
  agency_id: string;
  customer_name: string;
  customer_phone: string | null;
  customer_email: string | null;
  vehicle_id: string | null;
  start_date: string;
  end_date: string;
  total_price: number;
  status: string;
  source: "comparateur" | "direct";
};

const CITIES = [
  "Casablanca",
  "Rabat",
  "Salé",
  "Témara",
  "Marrakech",
  "Fès",
  "Tanger",
  "Agadir",
  "Meknès",
  "Oujda",
  "Kénitra",
  "Tétouan",
  "Mohammedia",
  "El Jadida",
  "Safi",
  "Béni Mellal",
  "Nador",
  "Essaouira",
];

const CATEGORIES = ["Citadine", "Berline", "SUV", "Utilitaire", "4x4", "Prestige"];
const TRANSMISSIONS = ["manuelle", "automatique"];
const FUELS = ["diesel", "essence", "hybride", "électrique"];

export default function TableauDeBordPage() {
  const { t } = useLanguage();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [agency, setAgency] = useState<Agency | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    (async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        router.push("/agence/connexion");
        return;
      }
      const { data } = await supabase
        .from("agencies")
        .select()
        .eq("owner_id", user.id)
        .maybeSingle();
      setAgency(data as Agency | null);

      const { data: adminRow } = await supabase
        .from("admin_users")
        .select("user_id")
        .eq("user_id", user.id)
        .maybeSingle();
      setIsAdmin(!!adminRow);

      setLoading(false);
    })();
  }, [router]);

  if (loading) {
    return (
      <div
        className="flex min-h-screen items-center justify-center"
        style={{ backgroundColor: "#0f172a" }}
      >
        <p className="text-white/70">{t("ag_common_loading")}</p>
      </div>
    );
  }

  if (!agency) {
    return <OnboardingForm onCreated={(a) => setAgency(a)} />;
  }

  return <Dashboard agency={agency} isAdmin={isAdmin} onLogout={async () => {
    await supabase.auth.signOut();
    router.push("/agence/connexion");
  }} />;
}

function OnboardingForm({ onCreated }: { onCreated: (a: Agency) => void }) {
  const [name, setName] = useState("");
  const [city, setCity] = useState("");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!name || !city) {
      setError("Veuillez remplir le nom et la ville.");
      return;
    }
    setSubmitting(true);
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;
    const { data, error } = await supabase
      .from("agencies")
      .insert({ name, city, phone, owner_id: user.id })
      .select()
      .single();
    setSubmitting(false);
    if (error) {
      setError(error.message);
      return;
    }
    onCreated(data as Agency);
  }

  return (
    <div
      className="flex min-h-screen items-center justify-center px-4 py-12"
      style={{ backgroundColor: "#0f172a" }}
    >
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-2xl">
        <div className="mb-6 text-center">
          <h1 className="text-2xl font-bold text-gray-900">Twiza Mobility</h1>
          <p className="mt-1 text-sm text-gray-500">Créez votre agence</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="agency-name">Nom de l'agence</Label>
            <Input
              id="agency-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Atlas Cars"
            />
          </div>
          <div className="space-y-2">
            <Label>Ville</Label>
            <Select value={city} onValueChange={setCity}>
              <SelectTrigger>
                <SelectValue placeholder="Choisir une ville" />
              </SelectTrigger>
              <SelectContent>
                {CITIES.map((c) => (
                  <SelectItem key={c} value={c}>
                    {c}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="agency-phone">Téléphone</Label>
            <Input
              id="agency-phone"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+212 6 12 34 56 78"
            />
          </div>
          {error && (
            <p className="text-sm font-medium" style={{ color: "#B8442B" }}>
              {error}
            </p>
          )}
          <Button
            type="submit"
            className="w-full text-white"
            style={{ backgroundColor: "#D97706" }}
            disabled={submitting}
          >
            {submitting ? "Création…" : "Créer mon agence"}
          </Button>
        </form>
      </div>
    </div>
  );
}

function Dashboard({
  agency,
  isAdmin,
  onLogout,
}: {
  agency: Agency;
  isAdmin: boolean;
  onLogout: () => void;
}) {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const { t } = useLanguage();
  const [tab, setTab] = useState("mon-compte");
  const [activeGroup, setActiveGroup] = useState<string | null>(null);

  useEffect(() => {
    if (isAdmin) {
      setTab("avis");
    }
  }, [isAdmin]);

  const loadVehicles = useCallback(async () => {
    const { data } = await supabase
      .from("vehicles")
      .select()
      .eq("agency_id", agency.id)
      .order("created_at", { ascending: false });
    setVehicles((data as Vehicle[]) ?? []);
  }, [agency.id]);

  const loadBookings = useCallback(async () => {
    const { data } = await supabase
      .from("bookings")
      .select()
      .eq("agency_id", agency.id)
      .order("created_at", { ascending: false });

    // Le numero d'un client venu via le comparateur reste masque
    // tant que l'agence n'a pas confirme -- pour eviter qu'elle
    // contacte le client en direct et contourne la commission Twiza.
    const masked = ((data as Booking[]) ?? []).map((b) =>
      b.source === "comparateur" && b.status !== "confirmed"
        ? { ...b, customer_phone: null, customer_email: null }
        : b
    );
    setBookings(masked);
  }, [agency.id]);

  useEffect(() => {
    loadVehicles();
    loadBookings();
  }, [loadVehicles, loadBookings]);

  const availableCount = vehicles.filter((v) => v.status === "available").length;
  const pendingBookings = bookings.filter((b) => b.status === "pending");
  const today = new Date().toISOString().slice(0, 10);
  const rentedVehicleIds = new Set(
    bookings
      .filter(
        (b) =>
          b.status === "confirmed" &&
          b.vehicle_id &&
          b.start_date <= today &&
          b.end_date >= today
      )
      .map((b) => b.vehicle_id as string)
  );
  const rentedCount = rentedVehicleIds.size;
  const confirmedRevenue = bookings
    .filter((b) => b.status === "confirmed")
    .reduce((sum, b) => sum + Number(b.total_price), 0);

  const chartData = bookings
    .filter((b) => b.status === "confirmed")
    .sort((a, b) => a.start_date.localeCompare(b.start_date))
    .slice(-10)
    .map((b) => ({
      date: new Date(b.start_date).toLocaleDateString("fr-FR", { day: "2-digit", month: "2-digit" }),
      revenu: Number(b.total_price),
    }));

  const navTriggerClass = (active: boolean) =>
    `flex items-center gap-1.5 rounded-md px-3 py-2 text-sm font-medium transition outline-none whitespace-nowrap ${
      active
        ? "bg-gradient-to-r from-amber-500/20 to-amber-600/20 text-amber-300 shadow-[0_0_15px_rgba(245,158,11,0.35)]"
        : "text-gray-300 hover:bg-white/5 hover:text-amber-300"
    }`;

  type NavItem = { value: string; label: string; icon: typeof Car; hiddenForAdmin?: boolean };
  type NavGroup = { key: string; label: string; icon: typeof Car; hiddenForAdmin?: boolean; items: NavItem[] };

  const GROUPS: NavGroup[] = [
    {
      key: "flotte",
      label: t("ag_nav_flotte"),
      icon: Car,
      hiddenForAdmin: true,
      items: [
        { value: "flotte", label: t("ag_item_flotte"), icon: Car },
        { value: "reservations", label: t("ag_item_reservations"), icon: ClipboardList },
        { value: "calendrier", label: t("ag_item_calendrier"), icon: CalendarDays },
        { value: "narsa", label: t("ag_item_narsa"), icon: FileWarning },
      ],
    },
    {
      key: "vehicule",
      label: t("ag_nav_vehicule"),
      icon: Wrench,
      items: [
        { value: "maintenance", label: t("ag_item_maintenance"), icon: Wrench, hiddenForAdmin: true },
        { value: "gps", label: t("ag_item_gps"), icon: MapPin, hiddenForAdmin: true },
        { value: "documents", label: t("ag_item_documents"), icon: FolderOpen },
        { value: "rentabilite", label: t("ag_item_rentabilite"), icon: TrendingUp },
      ],
    },
    {
      key: "client",
      label: t("ag_nav_client"),
      icon: Users,
      items: [
        { value: "avis", label: t("ag_item_avis"), icon: Star },
        { value: "reservations", label: t("ag_item_reservation_client"), icon: ClipboardList, hiddenForAdmin: true },
        { value: "facturation", label: t("ag_item_facturation"), icon: Receipt },
        { value: "identite", label: t("ag_item_identite"), icon: IdCard },
        { value: "fidelite", label: t("ag_item_fidelite"), icon: Gift },
        { value: "alerte-double", label: t("ag_item_alerte_double"), icon: AlertTriangle },
        { value: "liste-noire", label: t("ag_item_liste_noire"), icon: ShieldAlert },
      ],
    },
    {
      key: "admin",
      label: t("ag_nav_admin"),
      icon: UserCircle,
      items: [
        { value: "mon-compte", label: t("ag_item_mon_compte"), icon: UserCircle },
        { value: "verification", label: t("ag_item_verification"), icon: BadgeCheck },
        { value: "planning", label: t("ag_item_planning"), icon: Users },
        { value: "export-compta", label: t("ag_item_export_compta"), icon: FileSpreadsheet },
        { value: "revenus-prive", label: t("ag_item_revenus_prive"), icon: Receipt },
        { value: "succursales", label: t("ag_item_succursales"), icon: Building2, hiddenForAdmin: true },
      ],
    },
    {
      key: "reseau",
      label: t("ag_nav_reseau"),
      icon: Handshake,
      items: [
        { value: "stats", label: t("ag_item_stats"), icon: BarChart3 },
        { value: "marketplace", label: t("ag_item_marketplace"), icon: TrendingUp },
        { value: "entraide", label: t("ag_item_entraide"), icon: Handshake, hiddenForAdmin: true },
      ],
    },
  ];

  const visibleGroups = GROUPS.filter((g) => !(g.hiddenForAdmin && isAdmin));
  const activeGroupData = GROUPS.find((g) => g.key === activeGroup) ?? null;
  const visibleItems = activeGroupData
    ? activeGroupData.items.filter((i) => !(i.hiddenForAdmin && isAdmin))
    : [];

  function enterGroup(key: string) {
    const group = GROUPS.find((g) => g.key === key);
    if (!group) return;
    const items = group.items.filter((i) => !(i.hiddenForAdmin && isAdmin));
    if (items.length > 0) setTab(items[0].value);
    setActiveGroup(key);
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#05060A]">
      <Tabs value={tab} onValueChange={setTab}>
        <header className="sticky top-0 z-40 border-b border-amber-500/10 bg-[#0A0C16]/95 backdrop-blur-xl">
          <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-3">
            <button
              onClick={() => setActiveGroup(null)}
              className="flex shrink-0 flex-col items-start text-left"
            >
              <span className="text-base font-bold text-amber-400">Twiza Mobility</span>
              <span className="text-xs text-gray-500">{agency.name}</span>
            </button>

            <nav className="flex flex-wrap items-center gap-1">
              {visibleGroups.map((g) => (
                <button
                  key={g.key}
                  onClick={() => enterGroup(g.key)}
                  className={navTriggerClass(activeGroup === g.key)}
                >
                  <g.icon className="h-4 w-4" /> {g.label}
                </button>
              ))}
            </nav>

            <div className="flex shrink-0 items-center gap-3">
              <LanguageSwitcher languages={["fr", "ar"]} />
              <Link
                href="/agence/support"
                className="flex flex-col items-center rounded-md border border-amber-500/30 bg-amber-500/10 px-3 py-1.5 text-center hover:bg-amber-500/20"
              >
                <span className="text-sm font-medium text-amber-300">{t("ag_support_label")}</span>
                <span className="text-[10px] text-amber-400/80">{t("ag_support_hours")}</span>
              </Link>
              {isAdmin && (
                <Link
                  href="/admin"
                  className="hidden rounded-md border border-amber-500/30 bg-amber-500/10 px-3 py-1.5 text-sm font-medium text-amber-300 hover:bg-amber-500/20 lg:block"
                >
                  {t("ag_administrateur")}
                </Link>
              )}
              <Button
                variant="outline"
                onClick={onLogout}
                className="border-amber-500/20 bg-transparent text-gray-400 hover:bg-white/5 hover:text-amber-300"
              >
                {t("ag_deconnexion")}
              </Button>
            </div>
          </div>
        </header>

          <main className="flex-1 overflow-y-auto px-6 py-8">
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              <StatCard label={t("ag_stat_vehicules")} value={vehicles.length.toString()} />
              <StatCard label={t("ag_stat_disponibles")} value={availableCount.toString()} />
              <StatCard label={t("ag_stat_loues")} value={rentedCount.toString()} />
              <StatCard
                label={t("ag_stat_attente")}
                value={pendingBookings.length.toString()}
              />
            </div>

            <div className="mt-8">
              {activeGroup === null ? (
                <div className="rounded-xl border border-dashed border-amber-500/20 p-10 text-center text-gray-500">
                  {t("ag_choisir_module")}
                </div>
              ) : (
                <div>
                  <div className="mb-6 flex gap-2 overflow-x-auto border-b border-amber-500/10 pb-3">
                    {visibleItems.map((item) => (
                      <button
                        key={item.value}
                        onClick={() => setTab(item.value)}
                        className={navTriggerClass(tab === item.value)}
                      >
                        <item.icon className="h-4 w-4" /> {item.label}
                      </button>
                    ))}
                  </div>

          <TabsContent value="mon-compte" className="mt-6">
            <AccountTab agency={agency} bookings={bookings} />
          </TabsContent>

          <TabsContent value="flotte" className="mt-6">
            <FleetTab
              agencyId={agency.id}
              vehicles={vehicles}
              onChanged={loadVehicles}
            />
          </TabsContent>
          <TabsContent value="reservations" className="mt-6">
            <BookingsTab
              agencyId={agency.id}
              vehicles={vehicles}
              bookings={bookings}
              onChanged={loadBookings}
            />
          </TabsContent>
          <TabsContent value="facturation" className="mt-6">
            <FacturationTab agencyId={agency.id} agencyName={agency.name} bookings={bookings} />
          </TabsContent>
          <TabsContent value="calendrier" className="mt-6">
            <CalendarTab agencyId={agency.id} vehicles={vehicles} bookings={bookings} />
          </TabsContent>
          <TabsContent value="maintenance" className="mt-6">
            <MaintenanceTab agencyId={agency.id} vehicles={vehicles} />
          </TabsContent>
          <TabsContent value="documents" className="mt-6">
            <DocumentsTab agencyId={agency.id} />
          </TabsContent>
          <TabsContent value="verification" className="mt-6">
            <VerificationTab agencyId={agency.id} verified={agency.verified} />
          </TabsContent>
          <TabsContent value="narsa" className="mt-6">
            <NarsaTab agencyId={agency.id} vehicles={vehicles} bookings={bookings} />
          </TabsContent>
          <TabsContent value="avis" className="mt-6">
            <AvisTab agencyId={agency.id} />
          </TabsContent>
          <TabsContent value="entraide" className="mt-6">
            <EntraideTab agencyId={agency.id} agencyName={agency.name} />
          </TabsContent>
          <TabsContent value="liste-noire" className="mt-6">
            <BlacklistTab agencyId={agency.id} agencyName={agency.name} />
          </TabsContent>
          <TabsContent value="identite" className="mt-6">
            <IdentityTab agencyId={agency.id} bookings={bookings} />
          </TabsContent>
          <TabsContent value="alerte-double" className="mt-6">
            <ComingSoonTab
              title="Alerte double réservation"
              description="Cette alerte est maintenant active automatiquement dans le formulaire de nouvelle réservation (onglet Réservations), pas besoin d'un onglet séparé."
            />
          </TabsContent>
          <TabsContent value="gps" className="mt-6">
            <GpsTab agencyId={agency.id} vehicles={vehicles} bookings={bookings} />
          </TabsContent>
          <TabsContent value="succursales" className="mt-6">
            <BranchesTab agencyId={agency.id} />
          </TabsContent>
          <TabsContent value="planning" className="mt-6">
            <PlanningTab agencyId={agency.id} />
          </TabsContent>
          <TabsContent value="fidelite" className="mt-6">
            <LoyaltyTab agencyId={agency.id} />
          </TabsContent>
          <TabsContent value="stats" className="mt-6">
            <ComingSoonTab
              title="Statistiques comparatives réseau"
              description="Comparez votre taux d'occupation et vos performances à la moyenne du réseau Twiza, de façon anonymisée."
            />
          </TabsContent>
          <TabsContent value="rentabilite" className="mt-6">
            <RentabiliteTab agencyId={agency.id} vehicles={vehicles} />
          </TabsContent>
          <TabsContent value="marketplace" className="mt-6">
            <MarketplaceTab agencyId={agency.id} vehicles={vehicles} />
          </TabsContent>
          <TabsContent value="export-compta" className="mt-6">
            <ExportComptaTab agencyId={agency.id} vehicles={vehicles} bookings={bookings} />
          </TabsContent>
          <TabsContent value="revenus-prive" className="mt-6">
            <RevenusPriveTab confirmedRevenue={confirmedRevenue} bookings={bookings} />
          </TabsContent>
                </div>
              )}
            </div>
          </main>
      </Tabs>

      <footer className="border-t border-amber-500/10 bg-[#0A0C16] px-6 py-6 text-center text-xs text-gray-500">
        <div className="flex flex-wrap items-center justify-center gap-4">
          <Link href="/conditions-generales" className="hover:text-amber-300">{t("ag_footer_cgv")}</Link>
          <span>&middot;</span>
          <Link href="/politique-confidentialite" className="hover:text-amber-300">{t("ag_footer_politique")}</Link>
          <span>&middot;</span>
          <Link href="/agence/support" className="hover:text-amber-300">{t("ag_support_label")}</Link>
        </div>
        <p className="mt-2">&copy; {new Date().getFullYear()} Twiza Mobility</p>
      </footer>
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: string }){
  return (
    <div className="rounded-xl border border-amber-500/20 bg-white/5 p-5 shadow-[0_0_20px_rgba(245,158,11,0.08)] backdrop-blur-md">
      <p className="text-sm text-gray-400">{label}</p>
      <p className="mt-1 text-2xl font-bold text-white">{value}</p>
    </div>
  );
}
function ComingSoonTab({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="rounded-xl border border-dashed border-gray-300 bg-white p-8 text-center">
      <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
      <p className="mx-auto mt-2 max-w-md text-sm text-gray-500">
        {description}
      </p>
      <span className="mt-4 inline-block rounded-full bg-amber-100 px-3 py-1 text-xs font-medium text-amber-700">
        Bientôt disponible
      </span>
    </div>
  );
}

function AvisTab({ agencyId }: { agencyId: string }) {
  const { t } = useLanguage();
  const [reviews, setReviews] = useState<
    {
      id: string;
      customer_name: string;
      rating: number;
      comment: string | null;
      created_at: string;
    }[]
  >([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const { data } = await supabase
        .from("reviews")
        .select("id, customer_name, rating, comment, created_at")
        .eq("agency_id", agencyId)
        .eq("status", "approved")
        .order("created_at", { ascending: false });
      setReviews(data ?? []);
      setLoading(false);
    })();
  }, [agencyId]);

  async function handleReportReview(r: { id: string; customer_name: string; comment: string | null }) {
    const reason = window.prompt(t("ag_avis_report_prompt"));
    if (!reason) return;

    const { data: agencyRow } = await supabase
      .from("agencies")
      .select("name, phone")
      .eq("id", agencyId)
      .maybeSingle();

    const { data: refData } = await supabase.rpc("generate_ticket_reference");
    const ref = (refData as string) ?? `TWZ-${Date.now()}`;

    const { error } = await supabase.from("support_tickets").insert({
      reference: ref,
      source: "agence",
      category: "avis_signale",
      contact_name: agencyRow?.name || "Agence",
      contact_phone: agencyRow?.phone ?? null,
      subject: `Avis à examiner — ${r.customer_name}`,
      message: `Avis (${r.id}) : "${r.comment ?? ""}". Motif du signalement : ${reason}`,
    });

    if (error) {
      alert(t("ag_common_error") + " : " + error.message);
      return;
    }
    alert(t("ag_booking_report_sent"));
  }

  if (loading) {
    return <p className="text-gray-500">{t("ag_common_loading")}</p>;
  }

  if (reviews.length === 0) {
    return (
      <p className="text-gray-500">
        {t("ag_avis_empty")}
      </p>
    );
  }

  const average =
    reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
        <p className="text-sm text-gray-500">{t("ag_avis_average")}</p>
        <p className="mt-1 text-2xl font-bold text-gray-900">
          {average.toFixed(1)} / 5{" "}
          <span className="text-sm font-normal text-gray-500">
            ({reviews.length} {t("ag_avis_count")})
          </span>
        </p>
      </div>

      <div className="space-y-4">
        {reviews.map((r) => (
          <div
            key={r.id}
            className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
          >
            <div className="flex items-center justify-between">
              <p className="font-medium text-gray-900">{r.customer_name}</p>
              <p style={{ color: "#D97706" }}>
                {"★".repeat(r.rating)}
                {"☆".repeat(5 - r.rating)}
              </p>
            </div>
            {r.comment && (
              <p className="mt-2 text-sm text-gray-600">{r.comment}</p>
            )}
            <div className="mt-2 flex items-center justify-between">
              <p className="text-xs text-gray-400">
                {new Date(r.created_at).toLocaleDateString("fr-FR")}
              </p>
              <button
                onClick={() => handleReportReview(r)}
                className="text-xs font-medium text-gray-400 hover:text-red-600"
              >
                {t("ag_avis_report")}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function BlacklistTab({
  agencyId,
  agencyName,
}: {
  agencyId: string;
  agencyName: string;
}) {
  const { t } = useLanguage();
  type BlacklistEntry = {
    id: string;
    reporting_agency_id: string;
    reporting_agency_name: string;
    customer_name: string;
    customer_phone: string | null;
    reason: string;
    created_at: string;
  };

  const [entries, setEntries] = useState<BlacklistEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");

  const [form, setForm] = useState({
    customer_name: "",
    customer_phone: "",
    reason: "",
  });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const loadEntries = useCallback(async () => {
    const { data } = await supabase
      .from("blacklist_entries")
      .select()
      .order("created_at", { ascending: false });
    setEntries((data as BlacklistEntry[]) ?? []);
    setLoading(false);
  }, []);

  useEffect(() => {
    loadEntries();
  }, [loadEntries]);

  function update<K extends keyof typeof form>(key: K, value: string) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!form.customer_name || !form.reason) {
      setError(t("ag_bl_fill_required"));
      return;
    }

    setSubmitting(true);

    const { error: insertError } = await supabase
      .from("blacklist_entries")
      .insert({
        reporting_agency_id: agencyId,
        reporting_agency_name: agencyName,
        customer_name: form.customer_name,
        customer_phone: form.customer_phone || null,
        reason: form.reason,
      });

    setSubmitting(false);

    if (insertError) {
      setError(t("ag_common_generic_error"));
      return;
    }

    setForm({ customer_name: "", customer_phone: "", reason: "" });
    setOpen(false);
    loadEntries();
  }

  const filtered = entries.filter((e) => {
    const q = search.toLowerCase();
    return (
      e.customer_name.toLowerCase().includes(q) ||
      (e.customer_phone ?? "").toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
        <h3 className="text-sm font-semibold text-gray-900">
          {t("ag_common_how")}
        </h3>
        <p className="mt-2 text-sm text-gray-600">
          {t("ag_bl_explain")}
        </p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={t("ag_bl_search_placeholder")}
          className="sm:max-w-xs"
        />
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button className="text-white" style={{ backgroundColor: "#D97706" }}>
              + {t("ag_bl_report")}
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-lg">
            <DialogHeader>
              <DialogTitle>{t("ag_bl_report")}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="bl-name">{t("ag_addbook_customer_name")}</Label>
                <Input
                  id="bl-name"
                  value={form.customer_name}
                  onChange={(e) => update("customer_name", e.target.value)}
                  placeholder="Nom complet"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="bl-phone">{t("ag_bl_phone_optional")}</Label>
                <Input
                  id="bl-phone"
                  value={form.customer_phone}
                  onChange={(e) => update("customer_phone", e.target.value)}
                  placeholder="+212 6 12 34 56 78"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="bl-reason">{t("ag_bl_reason")}</Label>
                <Input
                  id="bl-reason"
                  value={form.reason}
                  onChange={(e) => update("reason", e.target.value)}
                  placeholder="Ex : impayé, dégâts non déclarés…"
                />
              </div>
              {error && (
                <p className="text-sm font-medium" style={{ color: "#B8442B" }}>
                  {error}
                </p>
              )}
              <Button
                type="submit"
                disabled={submitting}
                className="w-full text-white"
                style={{ backgroundColor: "#D97706" }}
              >
                {submitting ? t("ag_common_sending") : t("ag_bl_report")}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {loading ? (
        <p className="text-gray-500">{t("ag_common_loading")}</p>
      ) : filtered.length === 0 ? (
        <p className="text-gray-500">{t("ag_bl_empty")}</p>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white shadow-sm">
          <table className="w-full text-sm">
            <thead className="border-b border-gray-200 bg-gray-50 text-left text-gray-500">
              <tr>
                <th className="px-4 py-3 font-medium">{t("ag_addbook_customer_name")}</th>
                <th className="px-4 py-3 font-medium">{t("ag_addbook_phone")}</th>
                <th className="px-4 py-3 font-medium">{t("ag_bl_reason")}</th>
                <th className="px-4 py-3 font-medium">{t("ag_bl_reported_by")}</th>
                <th className="px-4 py-3 font-medium">{t("ag_common_date")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.map((e) => (
                <tr key={e.id} className="text-gray-700">
                  <td className="px-4 py-3 font-medium">{e.customer_name}</td>
                  <td className="px-4 py-3">{e.customer_phone ?? "—"}</td>
                  <td className="px-4 py-3">{e.reason}</td>
                  <td className="px-4 py-3">{e.reporting_agency_name}</td>
                  <td className="px-4 py-3">
                    {new Date(e.created_at).toLocaleDateString("fr-FR")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function LoyaltyTab({ agencyId }: { agencyId: string }) {
  const { t } = useLanguage();
  type LoyaltyCustomer = {
    id: string;
    customer_name: string;
    customer_phone: string | null;
    points: number;
    notes: string | null;
  };

  const [customers, setCustomers] = useState<LoyaltyCustomer[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);

  const [form, setForm] = useState({
    customer_name: "",
    customer_phone: "",
    points: "",
    notes: "",
  });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const loadCustomers = useCallback(async () => {
    const { data } = await supabase
      .from("loyalty_customers")
      .select()
      .eq("agency_id", agencyId)
      .order("points", { ascending: false });
    setCustomers((data as LoyaltyCustomer[]) ?? []);
    setLoading(false);
  }, [agencyId]);

  useEffect(() => {
    loadCustomers();
  }, [loadCustomers]);

  function update<K extends keyof typeof form>(key: K, value: string) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!form.customer_name) {
      setError(t("ag_loyalty_fill_required"));
      return;
    }

    setSubmitting(true);

    const { error: insertError } = await supabase.from("loyalty_customers").insert({
      agency_id: agencyId,
      customer_name: form.customer_name,
      customer_phone: form.customer_phone || null,
      points: form.points ? parseInt(form.points, 10) : 0,
      notes: form.notes || null,
    });

    setSubmitting(false);

    if (insertError) {
      setError(t("ag_common_generic_error"));
      return;
    }

    setForm({ customer_name: "", customer_phone: "", points: "", notes: "" });
    setOpen(false);
    loadCustomers();
  }

  async function addPoints(id: string, current: number, delta: number) {
    const newPoints = Math.max(0, current + delta);
    await supabase
      .from("loyalty_customers")
      .update({ points: newPoints })
      .eq("id", id);
    loadCustomers();
  }

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
        <h3 className="text-sm font-semibold text-gray-900">
          {t("ag_common_how")}
        </h3>
        <p className="mt-2 text-sm text-gray-600">
          {t("ag_loyalty_explain")}
        </p>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button className="text-white" style={{ backgroundColor: "#D97706" }}>
            + {t("ag_loyalty_add")}
          </Button>
        </DialogTrigger>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{t("ag_loyalty_add")}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="ly-name">{t("ag_addbook_customer_name")}</Label>
              <Input
                id="ly-name"
                value={form.customer_name}
                onChange={(e) => update("customer_name", e.target.value)}
                placeholder="Nom complet"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="ly-phone">{t("ag_bl_phone_optional")}</Label>
              <Input
                id="ly-phone"
                value={form.customer_phone}
                onChange={(e) => update("customer_phone", e.target.value)}
                placeholder="+212 6 12 34 56 78"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="ly-points">{t("ag_loyalty_starting_points")}</Label>
              <Input
                id="ly-points"
                type="number"
                value={form.points}
                onChange={(e) => update("points", e.target.value)}
                placeholder="0"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="ly-notes">{t("ag_common_notes_optional")}</Label>
              <Input
                id="ly-notes"
                value={form.notes}
                onChange={(e) => update("notes", e.target.value)}
                placeholder="Ex : client depuis 2024"
              />
            </div>
            {error && (
              <p className="text-sm font-medium" style={{ color: "#B8442B" }}>
                {error}
              </p>
            )}
            <Button
              type="submit"
              disabled={submitting}
              className="w-full text-white"
              style={{ backgroundColor: "#D97706" }}
            >
              {submitting ? t("ag_addveh_adding") : t("ag_docs_add_short")}
            </Button>
          </form>
        </DialogContent>
      </Dialog>

      {loading ? (
        <p className="text-gray-500">{t("ag_common_loading")}</p>
      ) : customers.length === 0 ? (
        <p className="text-gray-500">{t("ag_loyalty_empty")}</p>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white shadow-sm">
          <table className="w-full text-sm">
            <thead className="border-b border-gray-200 bg-gray-50 text-left text-gray-500">
              <tr>
                <th className="px-4 py-3 font-medium">{t("ag_addbook_customer_name")}</th>
                <th className="px-4 py-3 font-medium">{t("ag_addbook_phone")}</th>
                <th className="px-4 py-3 font-medium">{t("ag_loyalty_points")}</th>
                <th className="px-4 py-3 font-medium">{t("ag_common_notes_optional")}</th>
                <th className="px-4 py-3 font-medium"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {customers.map((c) => (
                <tr key={c.id} className="text-gray-700">
                  <td className="px-4 py-3 font-medium">{c.customer_name}</td>
                  <td className="px-4 py-3">{c.customer_phone ?? "—"}</td>
                  <td className="px-4 py-3">
                    <Badge className="bg-amber-100 text-amber-700">
                      {c.points} pts
                    </Badge>
                  </td>
                  <td className="px-4 py-3">{c.notes ?? "—"}</td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <button
                        onClick={() => addPoints(c.id, c.points, 10)}
                        className="text-sm font-medium hover:underline"
                        style={{ color: "#D97706" }}
                      >
                        +10
                      </button>
                      <button
                        onClick={() => addPoints(c.id, c.points, -10)}
                        className="text-sm font-medium text-gray-500 hover:underline"
                      >
                        -10
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function PlanningTab({ agencyId }: { agencyId: string }) {
  const { t } = useLanguage();
  type Shift = {
    id: string;
    employee_name: string;
    shift_date: string;
    start_time: string;
    end_time: string;
    notes: string | null;
  };

  const [shifts, setShifts] = useState<Shift[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);

  const [form, setForm] = useState({
    employee_name: "",
    shift_date: "",
    start_time: "",
    end_time: "",
    notes: "",
  });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const loadShifts = useCallback(async () => {
    const { data } = await supabase
      .from("employee_shifts")
      .select()
      .eq("agency_id", agencyId)
      .order("shift_date", { ascending: true });
    setShifts((data as Shift[]) ?? []);
    setLoading(false);
  }, [agencyId]);

  useEffect(() => {
    loadShifts();
  }, [loadShifts]);

  function update<K extends keyof typeof form>(key: K, value: string) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!form.employee_name || !form.shift_date || !form.start_time || !form.end_time) {
      setError(t("ag_addveh_fill_all"));
      return;
    }

    setSubmitting(true);

    const { error: insertError } = await supabase.from("employee_shifts").insert({
      agency_id: agencyId,
      employee_name: form.employee_name,
      shift_date: form.shift_date,
      start_time: form.start_time,
      end_time: form.end_time,
      notes: form.notes || null,
    });

    setSubmitting(false);

    if (insertError) {
      setError(t("ag_common_generic_error"));
      return;
    }

    setForm({ employee_name: "", shift_date: "", start_time: "", end_time: "", notes: "" });
    setOpen(false);
    loadShifts();
  }

  async function deleteShift(id: string) {
    await supabase.from("employee_shifts").delete().eq("id", id);
    loadShifts();
  }

  const today = new Date().toISOString().slice(0, 10);
  const upcoming = shifts.filter((s) => s.shift_date >= today);

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
        <h3 className="text-sm font-semibold text-gray-900">
          {t("ag_common_how")}
        </h3>
        <p className="mt-2 text-sm text-gray-600">
          {t("ag_planning_explain")}
        </p>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button className="text-white" style={{ backgroundColor: "#D97706" }}>
            + {t("ag_planning_add")}
          </Button>
        </DialogTrigger>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{t("ag_planning_add")}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="pl-name">{t("ag_planning_employee_name")}</Label>
              <Input
                id="pl-name"
                value={form.employee_name}
                onChange={(e) => update("employee_name", e.target.value)}
                placeholder="Youssef"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="pl-date">{t("ag_common_date")}</Label>
              <Input
                id="pl-date"
                type="date"
                value={form.shift_date}
                onChange={(e) => update("shift_date", e.target.value)}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="pl-start">{t("ag_planning_start_time")}</Label>
                <Input
                  id="pl-start"
                  type="time"
                  value={form.start_time}
                  onChange={(e) => update("start_time", e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="pl-end">{t("ag_planning_end_time")}</Label>
                <Input
                  id="pl-end"
                  type="time"
                  value={form.end_time}
                  onChange={(e) => update("end_time", e.target.value)}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="pl-notes">{t("ag_common_notes_optional")}</Label>
              <Input
                id="pl-notes"
                value={form.notes}
                onChange={(e) => update("notes", e.target.value)}
                placeholder="Ex : remise BMW Série 5 à 14h"
              />
            </div>
            {error && (
              <p className="text-sm font-medium" style={{ color: "#B8442B" }}>
                {error}
              </p>
            )}
            <Button
              type="submit"
              disabled={submitting}
              className="w-full text-white"
              style={{ backgroundColor: "#D97706" }}
            >
              {submitting ? t("ag_addveh_adding") : t("ag_docs_add_short")}
            </Button>
          </form>
        </DialogContent>
      </Dialog>

      {loading ? (
        <p className="text-gray-500">{t("ag_common_loading")}</p>
      ) : upcoming.length === 0 ? (
        <p className="text-gray-500">{t("ag_planning_empty")}</p>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white shadow-sm">
          <table className="w-full text-sm">
            <thead className="border-b border-gray-200 bg-gray-50 text-left text-gray-500">
              <tr>
                <th className="px-4 py-3 font-medium">{t("ag_planning_employee")}</th>
                <th className="px-4 py-3 font-medium">{t("ag_common_date")}</th>
                <th className="px-4 py-3 font-medium">{t("ag_planning_schedule")}</th>
                <th className="px-4 py-3 font-medium">{t("ag_common_notes_optional")}</th>
                <th className="px-4 py-3 font-medium"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {upcoming.map((s) => (
                <tr key={s.id} className="text-gray-700">
                  <td className="px-4 py-3 font-medium">{s.employee_name}</td>
                  <td className="px-4 py-3">{s.shift_date}</td>
                  <td className="px-4 py-3">
                    {s.start_time} – {s.end_time}
                  </td>
                  <td className="px-4 py-3">{s.notes ?? "—"}</td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => deleteShift(s.id)}
                      className="text-sm font-medium text-red-600 hover:text-red-700"
                    >
                      {t("ag_common_delete")}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function BranchesTab({ agencyId }: { agencyId: string }) {
  const { t } = useLanguage();
  type Branch = {
    id: string;
    name: string;
    city: string;
    address: string | null;
    phone: string | null;
  };

  const [branches, setBranches] = useState<Branch[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);

  const [form, setForm] = useState({
    name: "",
    city: "",
    address: "",
    phone: "",
  });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const loadBranches = useCallback(async () => {
    const { data } = await supabase
      .from("agency_branches")
      .select()
      .eq("agency_id", agencyId)
      .order("created_at", { ascending: false });
    setBranches((data as Branch[]) ?? []);
    setLoading(false);
  }, [agencyId]);

  useEffect(() => {
    loadBranches();
  }, [loadBranches]);

  function update<K extends keyof typeof form>(key: K, value: string) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!form.name || !form.city) {
      setError(t("ag_branches_fill_required"));
      return;
    }

    setSubmitting(true);

    const { error: insertError } = await supabase.from("agency_branches").insert({
      agency_id: agencyId,
      name: form.name,
      city: form.city,
      address: form.address || null,
      phone: form.phone || null,
    });

    setSubmitting(false);

    if (insertError) {
      setError(t("ag_common_generic_error"));
      return;
    }

    setForm({ name: "", city: "", address: "", phone: "" });
    setOpen(false);
    loadBranches();
  }

  async function deleteBranch(id: string) {
    await supabase.from("agency_branches").delete().eq("id", id);
    loadBranches();
  }

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
        <h3 className="text-sm font-semibold text-gray-900">
          {t("ag_common_how")}
        </h3>
        <p className="mt-2 text-sm text-gray-600">
          {t("ag_branches_explain")}
        </p>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button className="text-white" style={{ backgroundColor: "#D97706" }}>
            + {t("ag_branches_add")}
          </Button>
        </DialogTrigger>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{t("ag_branches_add")}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="br-name">{t("ag_branches_name")}</Label>
              <Input
                id="br-name"
                value={form.name}
                onChange={(e) => update("name", e.target.value)}
                placeholder="Atlas Cars — Agdal"
              />
            </div>
            <div className="space-y-2">
              <Label>{t("ag_branches_city")}</Label>
              <Select value={form.city} onValueChange={(v) => update("city", v)}>
                <SelectTrigger>
                  <SelectValue placeholder={t("ag_branches_choose_city")} />
                </SelectTrigger>
                <SelectContent>
                  {CITIES.map((c) => (
                    <SelectItem key={c} value={c}>
                      {c}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="br-address">{t("ag_branches_address")}</Label>
              <Input
                id="br-address"
                value={form.address}
                onChange={(e) => update("address", e.target.value)}
                placeholder="Avenue Mohammed V"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="br-phone">{t("ag_bl_phone_optional")}</Label>
              <Input
                id="br-phone"
                value={form.phone}
                onChange={(e) => update("phone", e.target.value)}
                placeholder="+212 6 12 34 56 78"
              />
            </div>
            {error && (
              <p className="text-sm font-medium" style={{ color: "#B8442B" }}>
                {error}
              </p>
            )}
            <Button
              type="submit"
              disabled={submitting}
              className="w-full text-white"
              style={{ backgroundColor: "#D97706" }}
            >
              {submitting ? t("ag_addveh_adding") : t("ag_docs_add_short")}
            </Button>
          </form>
        </DialogContent>
      </Dialog>

      {loading ? (
        <p className="text-gray-500">{t("ag_common_loading")}</p>
      ) : branches.length === 0 ? (
        <p className="text-gray-500">{t("ag_branches_empty")}</p>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {branches.map((b) => (
            <div
              key={b.id}
              className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
            >
              <h4 className="font-semibold text-gray-900">{b.name}</h4>
              <p className="text-sm text-gray-500">{b.city}</p>
              {b.address && (
                <p className="mt-2 text-sm text-gray-600">{b.address}</p>
              )}
              {b.phone && (
                <p className="mt-1 text-sm text-gray-600">{b.phone}</p>
              )}
              <button
                onClick={() => deleteBranch(b.id)}
                className="mt-4 text-sm font-medium text-red-600 hover:text-red-700"
              >
                {t("ag_common_delete")}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function GpsTab({
  agencyId,
  vehicles,
  bookings,
}: {
  agencyId: string;
  vehicles: Vehicle[];
  bookings: Booking[];
}) {
  const { t } = useLanguage();
  type Trip = {
    id: string;
    vehicle_id: string;
    booking_id: string | null;
    trip_date: string;
    start_location: string | null;
    end_location: string | null;
    distance_km: number | null;
    notes: string | null;
  };

  const [trips, setTrips] = useState<Trip[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [filterVehicleId, setFilterVehicleId] = useState("all");

  const [form, setForm] = useState({
    vehicle_id: "",
    booking_id: "",
    trip_date: "",
    start_location: "",
    end_location: "",
    distance_km: "",
    notes: "",
  });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const loadTrips = useCallback(async () => {
    const { data } = await supabase
      .from("vehicle_trips")
      .select()
      .eq("agency_id", agencyId)
      .order("trip_date", { ascending: false });
    setTrips((data as Trip[]) ?? []);
    setLoading(false);
  }, [agencyId]);

  useEffect(() => {
    loadTrips();
  }, [loadTrips]);

  function update<K extends keyof typeof form>(key: K, value: string) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!form.vehicle_id || !form.trip_date) {
      setError(t("ag_gps_fill_required"));
      return;
    }

    setSubmitting(true);

    const { error: insertError } = await supabase.from("vehicle_trips").insert({
      vehicle_id: form.vehicle_id,
      agency_id: agencyId,
      booking_id: form.booking_id || null,
      trip_date: form.trip_date,
      start_location: form.start_location || null,
      end_location: form.end_location || null,
      distance_km: form.distance_km ? parseFloat(form.distance_km) : null,
      notes: form.notes || null,
    });

    setSubmitting(false);

    if (insertError) {
      setError(t("ag_common_generic_error"));
      return;
    }

    setForm({
      vehicle_id: "",
      booking_id: "",
      trip_date: "",
      start_location: "",
      end_location: "",
      distance_km: "",
      notes: "",
    });
    setOpen(false);
    loadTrips();
  }

  function vehicleLabel(vehicleId: string): string {
    const v = vehicles.find((v) => v.id === vehicleId);
    return v ? `${v.brand} ${v.model} — ${v.plate}` : t("ag_narsa_unknown_vehicle");
  }

  const filtered =
    filterVehicleId === "all"
      ? trips
      : trips.filter((t) => t.vehicle_id === filterVehicleId);

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
        <h3 className="text-sm font-semibold text-gray-900">
          {t("ag_common_how")}
        </h3>
        <p className="mt-2 text-sm text-gray-600">
          {t("ag_gps_explain")}
        </p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Select value={filterVehicleId} onValueChange={setFilterVehicleId}>
          <SelectTrigger className="sm:max-w-xs">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t("ag_gps_all_vehicles")}</SelectItem>
            {vehicles.map((v) => (
              <SelectItem key={v.id} value={v.id}>
                {v.brand} {v.model} — {v.plate}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button className="text-white" style={{ backgroundColor: "#D97706" }}>
              + {t("ag_gps_add_trip")}
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-lg">
            <DialogHeader>
              <DialogTitle>{t("ag_gps_add_trip")}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label>{t("ag_addbook_vehicle")}</Label>
                <Select
                  value={form.vehicle_id}
                  onValueChange={(v) => update("vehicle_id", v)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder={t("ag_addbook_choose_vehicle")} />
                  </SelectTrigger>
                  <SelectContent>
                    {vehicles.map((v) => (
                      <SelectItem key={v.id} value={v.id}>
                        {v.brand} {v.model} — {v.plate}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>{t("ag_gps_linked_booking")}</Label>
                <Select
                  value={form.booking_id}
                  onValueChange={(v) => update("booking_id", v)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder={t("ag_common_choose")} />
                  </SelectTrigger>
                  <SelectContent>
                    {bookings.map((b) => (
                      <SelectItem key={b.id} value={b.id}>
                        {b.customer_name} ({b.start_date})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="gps-date">{t("ag_gps_trip_date")}</Label>
                <Input
                  id="gps-date"
                  type="date"
                  value={form.trip_date}
                  onChange={(e) => update("trip_date", e.target.value)}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="gps-start">{t("ag_gps_departure")}</Label>
                  <Input
                    id="gps-start"
                    value={form.start_location}
                    onChange={(e) => update("start_location", e.target.value)}
                    placeholder="Tanger"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="gps-end">{t("ag_gps_arrival")}</Label>
                  <Input
                    id="gps-end"
                    value={form.end_location}
                    onChange={(e) => update("end_location", e.target.value)}
                    placeholder="Rabat"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="gps-distance">{t("ag_gps_distance")}</Label>
                <Input
                  id="gps-distance"
                  type="number"
                  value={form.distance_km}
                  onChange={(e) => update("distance_km", e.target.value)}
                  placeholder="250"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="gps-notes">{t("ag_common_notes_optional")}</Label>
                <Input
                  id="gps-notes"
                  value={form.notes}
                  onChange={(e) => update("notes", e.target.value)}
                  placeholder="Ex : détour signalé par le client"
                />
              </div>
              {error && (
                <p className="text-sm font-medium" style={{ color: "#B8442B" }}>
                  {error}
                </p>
              )}
              <Button
                type="submit"
                disabled={submitting}
                className="w-full text-white"
                style={{ backgroundColor: "#D97706" }}
              >
                {submitting ? t("ag_common_saving") : t("ag_common_save")}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {loading ? (
        <p className="text-gray-500">{t("ag_common_loading")}</p>
      ) : filtered.length === 0 ? (
        <p className="text-gray-500">{t("ag_gps_empty")}</p>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white shadow-sm">
          <table className="w-full text-sm">
            <thead className="border-b border-gray-200 bg-gray-50 text-left text-gray-500">
              <tr>
                <th className="px-4 py-3 font-medium">{t("ag_addbook_vehicle")}</th>
                <th className="px-4 py-3 font-medium">{t("ag_common_date")}</th>
                <th className="px-4 py-3 font-medium">{t("ag_gps_trip")}</th>
                <th className="px-4 py-3 font-medium">{t("ag_gps_distance")}</th>
                <th className="px-4 py-3 font-medium">{t("ag_common_notes_optional")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.map((t) => (
                <tr key={t.id} className="text-gray-700">
                  <td className="px-4 py-3 font-medium">
                    {vehicleLabel(t.vehicle_id)}
                  </td>
                  <td className="px-4 py-3">{t.trip_date}</td>
                  <td className="px-4 py-3">
                    {t.start_location && t.end_location
                      ? `${t.start_location} → ${t.end_location}`
                      : "—"}
                  </td>
                  <td className="px-4 py-3">
                    {t.distance_km
                      ? `${t.distance_km.toLocaleString("fr-FR")} km`
                      : "—"}
                  </td>
                  <td className="px-4 py-3">{t.notes ?? "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function IdentityTab({
  agencyId,
  bookings,
}: {
  agencyId: string;
  bookings: Booking[];
}) {
  const { t } = useLanguage();
  type IdentityDoc = {
    id: string;
    booking_id: string;
    customer_name: string;
    doc_type: string;
    storage_path: string;
    created_at: string;
  };

  const DOC_TYPES = ["CIN", "Permis de conduire", "Passeport"];

  const [docs, setDocs] = useState<IdentityDoc[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [selectedBookingId, setSelectedBookingId] = useState("");
  const [docType, setDocType] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [signedUrls, setSignedUrls] = useState<Record<string, string>>({});

  const loadDocs = useCallback(async () => {
    const { data } = await supabase
      .from("customer_identity_docs")
      .select()
      .eq("agency_id", agencyId)
      .order("created_at", { ascending: false });
    setDocs((data as IdentityDoc[]) ?? []);
    setLoading(false);
  }, [agencyId]);

  useEffect(() => {
    loadDocs();
  }, [loadDocs]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!selectedBookingId || !docType || !file) {
      setError("Merci de choisir la réservation, le type de document et le fichier.");
      return;
    }

    setSubmitting(true);

    const booking = bookings.find((b) => b.id === selectedBookingId);
    const path = `${agencyId}/${Date.now()}-${file.name}`;

    const { error: uploadError } = await supabase.storage
      .from("customer-ids")
      .upload(path, file);

    if (uploadError) {
      setSubmitting(false);
      setError("Échec de l'envoi du fichier. Merci de réessayer.");
      return;
    }

    const { error: insertError } = await supabase
      .from("customer_identity_docs")
      .insert({
        booking_id: selectedBookingId,
        agency_id: agencyId,
        customer_name: booking?.customer_name ?? "Inconnu",
        doc_type: docType,
        storage_path: path,
      });

    setSubmitting(false);

    if (insertError) {
      setError("Fichier envoyé, mais échec de l'enregistrement.");
      return;
    }

    setSelectedBookingId("");
    setDocType("");
    setFile(null);
    setOpen(false);
    loadDocs();
  }

  async function viewDoc(storagePath: string) {
    if (signedUrls[storagePath]) {
      window.open(signedUrls[storagePath], "_blank");
      return;
    }
    const { data } = await supabase.storage
      .from("customer-ids")
      .createSignedUrl(storagePath, 300);
    if (data?.signedUrl) {
      setSignedUrls((prev) => ({ ...prev, [storagePath]: data.signedUrl }));
      window.open(data.signedUrl, "_blank");
    }
  }

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
        <h3 className="text-sm font-semibold text-gray-900">
          {t("ag_common_how")}
        </h3>
        <p className="mt-2 text-sm text-gray-600">
          Enregistrez la CIN, le permis ou le passeport du client pour
          chaque réservation. Ces documents sont stockés de façon privée et
          accessibles uniquement à votre agence.
        </p>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button className="text-white" style={{ backgroundColor: "#D97706" }}>
            + Ajouter un document
          </Button>
        </DialogTrigger>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Ajouter une pièce d'identité</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label>Réservation</Label>
              <Select
                value={selectedBookingId}
                onValueChange={setSelectedBookingId}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Choisir une réservation" />
                </SelectTrigger>
                <SelectContent>
                  {bookings.map((b) => (
                    <SelectItem key={b.id} value={b.id}>
                      {b.customer_name} ({b.start_date} → {b.end_date})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Type de document</Label>
              <Select value={docType} onValueChange={setDocType}>
                <SelectTrigger>
                  <SelectValue placeholder="Choisir" />
                </SelectTrigger>
                <SelectContent>
                  {DOC_TYPES.map((t) => (
                    <SelectItem key={t} value={t}>
                      {t}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="id-file">Fichier (photo ou scan)</Label>
              <Input
                id="id-file"
                type="file"
                accept="image/*,.pdf"
                onChange={(e) => setFile(e.target.files?.[0] ?? null)}
              />
            </div>
            {error && (
              <p className="text-sm font-medium" style={{ color: "#B8442B" }}>
                {error}
              </p>
            )}
            <Button
              type="submit"
              disabled={submitting}
              className="w-full text-white"
              style={{ backgroundColor: "#D97706" }}
            >
              {submitting ? "Envoi…" : "Ajouter"}
            </Button>
          </form>
        </DialogContent>
      </Dialog>

      {loading ? (
        <p className="text-gray-500">{t("ag_common_loading")}</p>
      ) : docs.length === 0 ? (
        <p className="text-gray-500">Aucun document enregistré pour le moment.</p>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white shadow-sm">
          <table className="w-full text-sm">
            <thead className="border-b border-gray-200 bg-gray-50 text-left text-gray-500">
              <tr>
                <th className="px-4 py-3 font-medium">Client</th>
                <th className="px-4 py-3 font-medium">Type</th>
                <th className="px-4 py-3 font-medium">Date</th>
                <th className="px-4 py-3 font-medium"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {docs.map((d) => (
                <tr key={d.id} className="text-gray-700">
                  <td className="px-4 py-3 font-medium">{d.customer_name}</td>
                  <td className="px-4 py-3">
                    <Badge className="bg-blue-100 text-blue-700">
                      {d.doc_type}
                    </Badge>
                  </td>
                  <td className="px-4 py-3">
                    {new Date(d.created_at).toLocaleDateString("fr-FR")}
                  </td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => viewDoc(d.storage_path)}
                      className="text-sm font-medium hover:underline"
                      style={{ color: "#D97706" }}
                    >
                      Voir
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function EntraideTab({
  agencyId,
  agencyName,
}: {
  agencyId: string;
  agencyName: string;
}) {
  const { t } = useLanguage();
  type MutualAidRequest = {
    id: string;
    requesting_agency_id: string;
    requesting_agency_name: string;
    city: string;
    category: string;
    start_date: string;
    end_date: string;
    notes: string | null;
    status: string;
    created_at: string;
  };

  const [requests, setRequests] = useState<MutualAidRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);

  const [form, setForm] = useState({
    city: "",
    category: "",
    start_date: "",
    end_date: "",
    notes: "",
  });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [radiusKm, setRadiusKm] = useState("2");
  const [nearbyVehicles, setNearbyVehicles] = useState<
    {
      vehicle_id: string;
      brand: string;
      model: string;
      category: string;
      agency_id: string;
      agency_name: string;
      agency_phone: string | null;
      distance_km: number;
    }[]
  >([]);
  const [nearbyLoading, setNearbyLoading] = useState(false);
  const [nearbyError, setNearbyError] = useState("");
  const [nearbySearched, setNearbySearched] = useState(false);

  const loadRequests = useCallback(async () => {
    const { data } = await supabase
      .from("mutual_aid_requests")
      .select()
      .order("created_at", { ascending: false });
    setRequests((data as MutualAidRequest[]) ?? []);
    setLoading(false);
  }, []);

  useEffect(() => {
    loadRequests();
  }, [loadRequests]);

  function update<K extends keyof typeof form>(key: K, value: string) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!form.city || !form.category || !form.start_date || !form.end_date) {
      setError(t("ag_entraide_fill_required"));
      return;
    }

    setSubmitting(true);

    const { error: insertError } = await supabase
      .from("mutual_aid_requests")
      .insert({
        requesting_agency_id: agencyId,
        requesting_agency_name: agencyName,
        city: form.city,
        category: form.category,
        start_date: form.start_date,
        end_date: form.end_date,
        notes: form.notes || null,
        status: "open",
      });

    setSubmitting(false);

    if (insertError) {
      setError(t("ag_common_generic_error"));
      return;
    }

    setForm({ city: "", category: "", start_date: "", end_date: "", notes: "" });
    setOpen(false);
    loadRequests();
  }

  async function markResolved(id: string) {
    await supabase
      .from("mutual_aid_requests")
      .update({ status: "resolved" })
      .eq("id", id);
    loadRequests();
  }

  async function searchNearby() {
    setNearbyLoading(true);
    setNearbyError("");
    setNearbySearched(true);

    const { data, error } = await supabase.rpc("nearby_available_vehicles", {
      p_agency_id: agencyId,
      p_radius_km: parseFloat(radiusKm) || 2,
    });

    setNearbyLoading(false);

    if (error) {
      setNearbyError(error.message);
      return;
    }

    setNearbyVehicles(data ?? []);
  }

  const openRequests = requests.filter((r) => r.status === "open");

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
        <h3 className="text-sm font-semibold text-gray-900">
          {t("ag_common_how")}
        </h3>
        <p className="mt-2 text-sm text-gray-600">
          {t("ag_entraide_explain")}
        </p>
      </div>

      <div className="rounded-xl border border-amber-500/30 bg-amber-50 p-5 shadow-sm">
        <h3 className="text-sm font-semibold text-gray-900">
          {t("ag_entraide_proximity_title")}
        </h3>
        <p className="mt-2 text-sm text-gray-600">
          {t("ag_entraide_proximity_explain")}
        </p>
        <div className="mt-4 flex flex-wrap items-end gap-3">
          <div>
            <Label htmlFor="radius">{t("ag_entraide_radius")}</Label>
            <Input
              id="radius"
              type="number"
              value={radiusKm}
              onChange={(e) => setRadiusKm(e.target.value)}
              className="w-32"
            />
          </div>
          <Button
            onClick={searchNearby}
            disabled={nearbyLoading}
            className="text-white"
            style={{ backgroundColor: "#D97706" }}
          >
            {nearbyLoading ? t("ag_entraide_searching") : t("ag_entraide_search_button")}
          </Button>
        </div>

        {nearbyError && (
          <div className="mt-3">
            <p className="text-sm font-medium text-red-600">
              {nearbyError.includes("position GPS")
                ? t("ag_entraide_no_gps")
                : nearbyError}
            </p>
            {nearbyError.includes("position GPS") && (
              <GpsSetupInline agencyId={agencyId} onSaved={searchNearby} />
            )}
          </div>
        )}

        {nearbySearched && !nearbyError && !nearbyLoading && (
          <div className="mt-4">
            {nearbyVehicles.length === 0 ? (
              <p className="text-sm text-gray-500">
                {t("ag_entraide_no_nearby")}
              </p>
            ) : (
              <div className="space-y-2">
                {nearbyVehicles.map((v) => (
                  <div
                    key={v.vehicle_id}
                    className="flex items-center justify-between rounded-lg border border-gray-200 bg-white p-3"
                  >
                    <div>
                      <p className="font-medium text-gray-900">
                        {v.brand} {v.model} &middot; {v.category}
                      </p>
                      <p className="text-sm text-gray-500">
                        {v.agency_name} &mdash; {v.distance_km.toFixed(1)} km
                        {v.agency_phone ? ` \u00b7 ${v.agency_phone}` : ""}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button className="text-white" style={{ backgroundColor: "#D97706" }}>
            + {t("ag_entraide_publish")}
          </Button>
        </DialogTrigger>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{t("ag_entraide_publish_title")}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label>{t("ag_branches_city")}</Label>
              <Select value={form.city} onValueChange={(v) => update("city", v)}>
                <SelectTrigger>
                  <SelectValue placeholder={t("ag_branches_choose_city")} />
                </SelectTrigger>
                <SelectContent>
                  {CITIES.map((c) => (
                    <SelectItem key={c} value={c}>
                      {c}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>{t("ag_entraide_category")}</Label>
              <Select
                value={form.category}
                onValueChange={(v) => update("category", v)}
              >
                <SelectTrigger>
                  <SelectValue placeholder={t("ag_common_choose")} />
                </SelectTrigger>
                <SelectContent>
                  {CATEGORIES.map((c) => (
                    <SelectItem key={c} value={c}>
                      {c}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="ea-start">{t("ag_addbook_start_date")}</Label>
                <Input
                  id="ea-start"
                  type="date"
                  value={form.start_date}
                  onChange={(e) => update("start_date", e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="ea-end">{t("ag_addbook_end_date")}</Label>
                <Input
                  id="ea-end"
                  type="date"
                  value={form.end_date}
                  onChange={(e) => update("end_date", e.target.value)}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="ea-notes">{t("ag_common_notes_optional")}</Label>
              <Input
                id="ea-notes"
                value={form.notes}
                onChange={(e) => update("notes", e.target.value)}
                placeholder="Ex : boîte automatique de préférence"
              />
            </div>
            {error && (
              <p className="text-sm font-medium" style={{ color: "#B8442B" }}>
                {error}
              </p>
            )}
            <Button
              type="submit"
              disabled={submitting}
              className="w-full text-white"
              style={{ backgroundColor: "#D97706" }}
            >
              {submitting ? t("ag_entraide_publishing") : t("ag_entraide_publish_button")}
            </Button>
          </form>
        </DialogContent>
      </Dialog>

      {loading ? (
        <p className="text-gray-500">{t("ag_common_loading")}</p>
      ) : openRequests.length === 0 ? (
        <p className="text-gray-500">
          {t("ag_entraide_no_requests")}
        </p>
      ) : (
        <div className="space-y-4">
          {openRequests.map((r) => (
            <div
              key={r.id}
              className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-semibold text-gray-900">
                    {r.category} {t("ag_entraide_at")} {r.city}
                  </p>
                  <p className="text-sm text-gray-500">
                    {t("ag_entraide_from")} {r.start_date} {t("ag_entraide_to")} {r.end_date}
                  </p>
                  <p className="mt-1 text-sm text-gray-600">
                    {t("ag_entraide_requested_by")} {r.requesting_agency_name}
                  </p>
                  {r.notes && (
                    <p className="mt-1 text-sm text-gray-500">{r.notes}</p>
                  )}
                </div>
                {r.requesting_agency_id === agencyId && (
                  <button
                    onClick={() => markResolved(r.id)}
                    className="text-sm font-medium hover:underline"
                    style={{ color: "#D97706" }}
                  >
                    {t("ag_entraide_mark_resolved")}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function GpsSetupInline({
  agencyId,
  onSaved,
}: {
  agencyId: string;
  onSaved: () => void;
}) {
  const { t } = useLanguage();
  const [latitude, setLatitude] = useState("");
  const [longitude, setLongitude] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  function useMyLocation() {
    if (!navigator.geolocation) {
      setError(t("ag_gpsset_no_geoloc"));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLatitude(pos.coords.latitude.toString());
        setLongitude(pos.coords.longitude.toString());
      },
      () => setError(t("ag_gpsset_fail_position"))
    );
  }

  async function handleSave() {
    if (!latitude || !longitude) {
      setError(t("ag_gpsset_fill_required"));
      return;
    }
    setSaving(true);
    setError("");
    const { error: updateError } = await supabase
      .from("agencies")
      .update({ latitude: parseFloat(latitude), longitude: parseFloat(longitude) })
      .eq("id", agencyId);
    setSaving(false);
    if (updateError) {
      setError(updateError.message);
      return;
    }
    onSaved();
  }

  return (
    <div className="mt-3 rounded-lg border border-gray-200 bg-white p-4">
      <Button
        type="button"
        variant="outline"
        onClick={useMyLocation}
        className="mb-3"
      >
        {t("ag_gpsset_use_current")}
      </Button>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <Label htmlFor="gps-lat">{t("ag_gpsset_latitude")}</Label>
          <Input
            id="gps-lat"
            value={latitude}
            onChange={(e) => setLatitude(e.target.value)}
            placeholder="35.7595"
          />
        </div>
        <div>
          <Label htmlFor="gps-lon">{t("ag_gpsset_longitude")}</Label>
          <Input
            id="gps-lon"
            value={longitude}
            onChange={(e) => setLongitude(e.target.value)}
            placeholder="-5.8340"
          />
        </div>
      </div>
      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
      <Button
        type="button"
        onClick={handleSave}
        disabled={saving}
        className="mt-3 text-white"
        style={{ backgroundColor: "#D97706" }}
      >
        {saving ? t("ag_common_saving") : t("ag_gpsset_save")}
      </Button>
    </div>
  );
}

function RentabiliteTab({
  agencyId,
  vehicles,
}: {
  agencyId: string;
  vehicles: Vehicle[];
}) {
  const { t } = useLanguage();
  type ProfitRow = {
    vehicle_id: string;
    brand: string;
    model: string;
    mileage: number;
    total_revenue: number;
    total_expenses: number;
    net_profit: number;
    profit_per_1000km: number | null;
  };

  const [rows, setRows] = useState<ProfitRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [open, setOpen] = useState(false);

  const [expenseVehicleId, setExpenseVehicleId] = useState("");
  const [expenseCategory, setExpenseCategory] = useState("");
  const [expenseAmount, setExpenseAmount] = useState("");
  const [expenseDate, setExpenseDate] = useState("");
  const [expenseNotes, setExpenseNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const EXPENSE_CATEGORIES = ["carburant", "reparation", "assurance", "entretien", "autre"];

  const loadProfitability = useCallback(async () => {
    setLoading(true);
    const { data, error } = await supabase.rpc("vehicle_profitability", {
      p_agency_id: agencyId,
    });
    if (error) {
      setError(error.message);
    } else {
      setRows((data as ProfitRow[]) ?? []);
    }
    setLoading(false);
  }, [agencyId]);

  useEffect(() => {
    loadProfitability();
  }, [loadProfitability]);

  async function handleAddExpense(e: React.FormEvent) {
    e.preventDefault();
    if (!expenseVehicleId || !expenseCategory || !expenseAmount || !expenseDate) {
      setError(t("ag_addveh_fill_all"));
      return;
    }
    setSubmitting(true);
    setError("");

    const { error: insertError } = await supabase.from("vehicle_expenses").insert({
      vehicle_id: expenseVehicleId,
      agency_id: agencyId,
      category: expenseCategory,
      amount: parseFloat(expenseAmount),
      expense_date: expenseDate,
      notes: expenseNotes || null,
    });

    setSubmitting(false);

    if (insertError) {
      setError(insertError.message);
      return;
    }

    setExpenseVehicleId("");
    setExpenseCategory("");
    setExpenseAmount("");
    setExpenseDate("");
    setExpenseNotes("");
    setOpen(false);
    loadProfitability();
  }

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
        <h3 className="text-sm font-semibold text-gray-900">{t("ag_common_how")}</h3>
        <p className="mt-2 text-sm text-gray-600">
          {t("ag_rent_explain")}
        </p>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button className="text-white" style={{ backgroundColor: "#D97706" }}>
            + {t("ag_rent_add_expense")}
          </Button>
        </DialogTrigger>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{t("ag_rent_add_expense")}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleAddExpense} className="space-y-4">
            <div className="space-y-2">
              <Label>{t("ag_addbook_vehicle")}</Label>
              <Select value={expenseVehicleId} onValueChange={setExpenseVehicleId}>
                <SelectTrigger>
                  <SelectValue placeholder={t("ag_addbook_choose_vehicle")} />
                </SelectTrigger>
                <SelectContent>
                  {vehicles.map((v) => (
                    <SelectItem key={v.id} value={v.id}>
                      {v.brand} {v.model} &mdash; {v.plate}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>{t("ag_addveh_category")}</Label>
              <Select value={expenseCategory} onValueChange={setExpenseCategory}>
                <SelectTrigger>
                  <SelectValue placeholder={t("ag_common_choose")} />
                </SelectTrigger>
                <SelectContent>
                  {EXPENSE_CATEGORIES.map((c) => (
                    <SelectItem key={c} value={c}>
                      {c}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="exp-amount">{t("ag_narsa_amount")}</Label>
              <Input
                id="exp-amount"
                type="number"
                value={expenseAmount}
                onChange={(e) => setExpenseAmount(e.target.value)}
                placeholder="500"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="exp-date">{t("ag_common_date")}</Label>
              <Input
                id="exp-date"
                type="date"
                value={expenseDate}
                onChange={(e) => setExpenseDate(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="exp-notes">{t("ag_common_notes_optional")}</Label>
              <Input
                id="exp-notes"
                value={expenseNotes}
                onChange={(e) => setExpenseNotes(e.target.value)}
                placeholder="Ex : vidange + plaquettes"
              />
            </div>
            {error && <p className="text-sm text-red-600">{error}</p>}
            <Button
              type="submit"
              disabled={submitting}
              className="w-full text-white"
              style={{ backgroundColor: "#D97706" }}
            >
              {submitting ? t("ag_common_saving") : t("ag_common_save")}
            </Button>
          </form>
        </DialogContent>
      </Dialog>

      {loading ? (
        <p className="text-gray-500">{t("ag_common_loading")}</p>
      ) : rows.length === 0 ? (
        <p className="text-gray-500">{t("ag_fleet_empty")}</p>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white shadow-sm">
          <table className="w-full text-sm">
            <thead className="border-b border-gray-200 bg-gray-50 text-left text-gray-500">
              <tr>
                <th className="px-4 py-3 font-medium">{t("ag_addbook_vehicle")}</th>
                <th className="px-4 py-3 font-medium">{t("ag_maint_mileage")}</th>
                <th className="px-4 py-3 font-medium">{t("ag_rent_revenue")}</th>
                <th className="px-4 py-3 font-medium">{t("ag_rent_expenses")}</th>
                <th className="px-4 py-3 font-medium">{t("ag_rent_net_profit")}</th>
                <th className="px-4 py-3 font-medium">{t("ag_rent_per_1000km")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {rows.map((r) => (
                <tr key={r.vehicle_id} className="text-gray-700">
                  <td className="px-4 py-3 font-medium">
                    {r.brand} {r.model}
                  </td>
                  <td className="px-4 py-3">
                    {r.mileage ? `${r.mileage.toLocaleString("fr-FR")} km` : "—"}
                  </td>
                  <td className="px-4 py-3">{r.total_revenue.toLocaleString("fr-FR")} MAD</td>
                  <td className="px-4 py-3">{r.total_expenses.toLocaleString("fr-FR")} MAD</td>
                  <td
                    className={`px-4 py-3 font-semibold ${
                      r.net_profit >= 0 ? "text-green-700" : "text-red-700"
                    }`}
                  >
                    {r.net_profit.toLocaleString("fr-FR")} MAD
                  </td>
                  <td className="px-4 py-3">
                    {r.profit_per_1000km !== null
                      ? `${r.profit_per_1000km.toLocaleString("fr-FR")} MAD`
                      : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function MarketplaceTab({
  agencyId,
  vehicles,
}: {
  agencyId: string;
  vehicles: Vehicle[];
}) {
  const { t } = useLanguage();
  type Listing = {
    id: string;
    vehicle_id: string;
    agency_id: string;
    asking_price: number;
    reason: string | null;
    status: string;
    created_at: string;
    buyer_agency_id?: string | null;
    sold_price?: number | null;
    sold_at?: string | null;
    reject_reason?: string | null;
  };

  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);

  const [listVehicleId, setListVehicleId] = useState("");
  const [askingPrice, setAskingPrice] = useState("");
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [salesHistory, setSalesHistory] = useState<Listing[]>([]);
  const [purchaseHistory, setPurchaseHistory] = useState<Listing[]>([]);
  const [agencyNames, setAgencyNames] = useState<Record<string, string>>({});

  const [buyingListing, setBuyingListing] = useState<Listing | null>(null);
  const [buyPrice, setBuyPrice] = useState("");
  const [buyError, setBuyError] = useState("");
  const [buySubmitting, setBuySubmitting] = useState(false);

  const loadListings = useCallback(async () => {
    const { data } = await supabase
      .from("vehicle_marketplace_listings")
      .select()
      .or(`status.eq.available,agency_id.eq.${agencyId}`)
      .order("created_at", { ascending: false });
    setListings((data as Listing[]) ?? []);
    setLoading(false);
  }, [agencyId]);

  const loadHistory = useCallback(async () => {
    const { data: sold } = await supabase
      .from("vehicle_marketplace_listings")
      .select()
      .eq("agency_id", agencyId)
      .eq("status", "sold")
      .order("sold_at", { ascending: false });
    const { data: bought } = await supabase
      .from("vehicle_marketplace_listings")
      .select()
      .eq("buyer_agency_id", agencyId)
      .eq("status", "sold")
      .order("sold_at", { ascending: false });

    setSalesHistory((sold as Listing[]) ?? []);
    setPurchaseHistory((bought as Listing[]) ?? []);

    const ids = Array.from(
      new Set(
        [...((sold as Listing[]) ?? []), ...((bought as Listing[]) ?? [])]
          .flatMap((l) => [l.agency_id, l.buyer_agency_id])
          .filter((v): v is string => Boolean(v))
      )
    );
    if (ids.length > 0) {
      const { data: ags } = await supabase.from("agencies").select("id,name").in("id", ids);
      const map: Record<string, string> = {};
      (ags ?? []).forEach((a: { id: string; name: string }) => {
        map[a.id] = a.name;
      });
      setAgencyNames(map);
    }
  }, [agencyId]);

  useEffect(() => {
    loadListings();
    loadHistory();
  }, [loadListings, loadHistory]);

  async function confirmPurchase() {
    if (!buyingListing) return;
    if (!buyPrice) {
      setBuyError(t("ag_market_fill_required"));
      return;
    }
    setBuySubmitting(true);
    setBuyError("");

    const { error: buyErr } = await supabase
      .from("vehicle_marketplace_listings")
      .update({
        status: "sold",
        buyer_agency_id: agencyId,
        sold_price: parseFloat(buyPrice),
        sold_at: new Date().toISOString(),
      })
      .eq("id", buyingListing.id)
      .eq("status", "available");

    setBuySubmitting(false);

    if (buyErr) {
      setBuyError(buyErr.message);
      return;
    }

    setBuyingListing(null);
    setBuyPrice("");
    loadListings();
    loadHistory();
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!listVehicleId || !askingPrice) {
      setError(t("ag_market_fill_required"));
      return;
    }
    setSubmitting(true);
    setError("");

    const { error: insertError } = await supabase.from("vehicle_marketplace_listings").insert({
      vehicle_id: listVehicleId,
      agency_id: agencyId,
      asking_price: parseFloat(askingPrice),
      reason: reason || null,
      status: "pending",
    });

    setSubmitting(false);

    if (insertError) {
      setError(insertError.message);
      return;
    }

    setListVehicleId("");
    setAskingPrice("");
    setReason("");
    setOpen(false);
    loadListings();
  }

  async function withdrawListing(id: string) {
    await supabase
      .from("vehicle_marketplace_listings")
      .update({ status: "withdrawn" })
      .eq("id", id);
    loadListings();
  }

  const myListings = listings.filter((l) => l.agency_id === agencyId);
  const otherListings = listings.filter((l) => l.agency_id !== agencyId);

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
        <h3 className="text-sm font-semibold text-gray-900">{t("ag_common_how")}</h3>
        <p className="mt-2 text-sm text-gray-600">
          {t("ag_market_explain")}
        </p>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button className="text-white" style={{ backgroundColor: "#D97706" }}>
            + {t("ag_market_sell")}
          </Button>
        </DialogTrigger>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{t("ag_market_sell")}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label>{t("ag_addbook_vehicle")}</Label>
              <Select value={listVehicleId} onValueChange={setListVehicleId}>
                <SelectTrigger>
                  <SelectValue placeholder={t("ag_addbook_choose_vehicle")} />
                </SelectTrigger>
                <SelectContent>
                  {vehicles.map((v) => (
                    <SelectItem key={v.id} value={v.id}>
                      {v.brand} {v.model} &mdash; {v.plate}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="mk-price">{t("ag_market_price")}</Label>
              <Input
                id="mk-price"
                type="number"
                value={askingPrice}
                onChange={(e) => setAskingPrice(e.target.value)}
                placeholder="80000"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="mk-reason">{t("ag_market_reason")}</Label>
              <Input
                id="mk-reason"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Ex : renouvellement de flotte"
              />
            </div>
            {error && <p className="text-sm text-red-600">{error}</p>}
            <Button
              type="submit"
              disabled={submitting}
              className="w-full text-white"
              style={{ backgroundColor: "#D97706" }}
            >
              {submitting ? t("ag_entraide_publishing") : t("ag_market_publish")}
            </Button>
          </form>
        </DialogContent>
      </Dialog>

      {loading ? (
        <p className="text-gray-500">{t("ag_common_loading")}</p>
      ) : (
        <>
          {myListings.length > 0 && (
            <div>
              <h3 className="mb-3 text-sm font-semibold text-gray-900">{t("ag_market_my_listings")}</h3>
              <div className="space-y-3">
                {myListings.map((l) => {
                  const v = vehicles.find((veh) => veh.id === l.vehicle_id);
                  return (
                    <div
                      key={l.id}
                      className="flex items-center justify-between rounded-xl border border-gray-200 bg-white p-4 shadow-sm"
                    >
                      <div>
                        <p className="font-medium text-gray-900">
                          {v ? `${v.brand} ${v.model}` : t("ag_narsa_unknown_vehicle")}
                        </p>
                        <p className="text-sm text-gray-500">
                          {l.asking_price.toLocaleString("fr-FR")} MAD
                        </p>
                        {l.status === "pending" && (
                          <span className="mt-1 inline-block rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-700">
                            {t("ag_market_status_pending")}
                          </span>
                        )}
                        {l.status === "rejected" && (
                          <span className="mt-1 inline-block rounded-full bg-red-100 px-2 py-0.5 text-xs font-medium text-red-700">
                            {t("ag_market_status_rejected")}
                            {l.reject_reason ? ` : ${l.reject_reason}` : ""}
                          </span>
                        )}
                      </div>
                      <button
                        onClick={() => withdrawListing(l.id)}
                        className="text-sm font-medium text-red-600 hover:text-red-700"
                      >
                        {t("ag_market_withdraw")}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <div>
            <h3 className="mb-3 text-sm font-semibold text-gray-900">
              {t("ag_market_network_listings")}
            </h3>
            {otherListings.length === 0 ? (
              <p className="text-gray-500">{t("ag_market_no_other_listings")}</p>
            ) : (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {otherListings.map((l) => (
                  <div
                    key={l.id}
                    className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
                  >
                    <p className="font-semibold text-gray-900">
                      {t("ag_market_vehicle_id")} {l.vehicle_id.slice(0, 8)}
                    </p>
                    <p className="mt-2 text-xl font-bold text-amber-700">
                      {l.asking_price.toLocaleString("fr-FR")} MAD
                    </p>
                    {l.reason && <p className="mt-1 text-sm text-gray-500">{l.reason}</p>}
                    <Button
                      onClick={() => {
                        setBuyingListing(l);
                        setBuyPrice(String(l.asking_price));
                        setBuyError("");
                      }}
                      className="mt-3 w-full text-white"
                      style={{ backgroundColor: "#D97706" }}
                    >
                      {t("ag_market_buy_button")}
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {salesHistory.length > 0 && (
            <div>
              <h3 className="mb-3 text-sm font-semibold text-gray-900">
                {t("ag_market_sales_history")}
              </h3>
              <div className="space-y-3">
                {salesHistory.map((l) => {
                  const v = vehicles.find((veh) => veh.id === l.vehicle_id);
                  return (
                    <div
                      key={l.id}
                      className="flex items-center justify-between rounded-xl border border-gray-200 bg-white p-4 shadow-sm"
                    >
                      <div>
                        <p className="font-medium text-gray-900">
                          {v ? `${v.brand} ${v.model}` : t("ag_narsa_unknown_vehicle")}
                        </p>
                        <p className="text-sm text-gray-500">
                          {t("ag_market_sold_to")}{" "}
                          {l.buyer_agency_id
                            ? agencyNames[l.buyer_agency_id] ?? l.buyer_agency_id.slice(0, 8)
                            : "—"}
                          {" "}&middot;{" "}
                          {(l.sold_price ?? l.asking_price).toLocaleString("fr-FR")} MAD
                          {l.sold_at && (
                            <> &middot; {new Date(l.sold_at).toLocaleDateString("fr-FR")}</>
                          )}
                        </p>
                      </div>
                      <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-700">
                        {t("ag_market_status_sold")}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {purchaseHistory.length > 0 && (
            <div>
              <h3 className="mb-3 text-sm font-semibold text-gray-900">
                {t("ag_market_purchase_history")}
              </h3>
              <div className="space-y-3">
                {purchaseHistory.map((l) => (
                  <div
                    key={l.id}
                    className="flex items-center justify-between rounded-xl border border-gray-200 bg-white p-4 shadow-sm"
                  >
                    <div>
                      <p className="font-medium text-gray-900">
                        {t("ag_market_vehicle_id")} {l.vehicle_id.slice(0, 8)}
                      </p>
                      <p className="text-sm text-gray-500">
                        {t("ag_market_bought_from")}{" "}
                        {agencyNames[l.agency_id] ?? l.agency_id.slice(0, 8)}
                        {" "}&middot;{" "}
                        {(l.sold_price ?? l.asking_price).toLocaleString("fr-FR")} MAD
                        {l.sold_at && (
                          <> &middot; {new Date(l.sold_at).toLocaleDateString("fr-FR")}</>
                        )}
                      </p>
                    </div>
                    <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-700">
                      {t("ag_market_status_sold")}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}

      <Dialog open={!!buyingListing} onOpenChange={(o) => !o && setBuyingListing(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{t("ag_market_buy_title")}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <p className="text-sm text-gray-600">{t("ag_market_buy_explain")}</p>
            <div className="space-y-2">
              <Label htmlFor="buy-price">{t("ag_market_final_price")}</Label>
              <Input
                id="buy-price"
                type="number"
                value={buyPrice}
                onChange={(e) => setBuyPrice(e.target.value)}
              />
            </div>
            {buyError && <p className="text-sm text-red-600">{buyError}</p>}
            <Button
              onClick={confirmPurchase}
              disabled={buySubmitting}
              className="w-full text-white"
              style={{ backgroundColor: "#D97706" }}
            >
              {buySubmitting ? t("ag_common_saving") : t("ag_market_confirm_purchase")}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function AccountTab({
  agency,
  bookings,
}: {
  agency: Agency;
  bookings: Booking[];
}) {
  const { t } = useLanguage();
  const [name, setName] = useState(agency.name);
  const [city, setCity] = useState(agency.city);
  const [phone, setPhone] = useState(agency.phone ?? "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");
    setSuccess(false);

    const { error: updateError } = await supabase
      .from("agencies")
      .update({ name, city, phone })
      .eq("id", agency.id);

    setSaving(false);

    if (updateError) {
      setError(updateError.message);
      return;
    }

    setSuccess(true);
  }

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-xl font-semibold text-gray-900">{t("ag_item_mon_compte")}</h2>
        <p className="mt-1 text-sm text-gray-500">
          {t("ag_account_intro")}
        </p>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <h3 className="text-sm font-semibold text-gray-900">{t("ag_account_profile_title")}</h3>
        <form onSubmit={handleSaveProfile} className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="acc-name">{t("ag_account_agency_name")}</Label>
            <Input id="acc-name" value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label>{t("ag_branches_city")}</Label>
            <Select value={city} onValueChange={setCity}>
              <SelectTrigger id="acc-city">
                <SelectValue placeholder={t("ag_branches_choose_city")} />
              </SelectTrigger>
              <SelectContent>
                {CITIES.map((c) => (
                  <SelectItem key={c} value={c}>
                    {c}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="acc-phone">{t("ag_addbook_phone")}</Label>
            <Input id="acc-phone" value={phone} onChange={(e) => setPhone(e.target.value)} />
          </div>
          <div className="flex items-end">
            <Button type="submit" disabled={saving} className="text-white" style={{ backgroundColor: "#D97706" }}>
              {saving ? t("ag_common_saving") : t("ag_common_save")}
            </Button>
          </div>
        </form>
        {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
        {success && (
          <p className="mt-3 text-sm text-green-700">
            {t("ag_account_updated")}
          </p>
        )}
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <h3 className="mb-4 text-sm font-semibold text-gray-900">{t("ag_account_gps_title")}</h3>
        <GpsSetupInline agencyId={agency.id} onSaved={() => setSuccess(true)} />
      </div>

      <div>
        <h3 className="mb-3 text-sm font-semibold text-gray-900">{t("ag_account_docs_title")}</h3>
        <DocumentsTab agencyId={agency.id} />
      </div>

      <div>
        <h3 className="mb-3 text-sm font-semibold text-gray-900">{t("ag_account_billing_title")}</h3>
        <FacturationTab agencyId={agency.id} agencyName={agency.name} bookings={bookings} />
      </div>
    </div>
  );
}

function DocumentsTab({ agencyId }: { agencyId: string }) {
  const { t } = useLanguage();
  type Doc = {
    id: string;
    name: string;
    category: string;
    file_url: string;
    created_at: string;
  };

  const CATEGORIES_DOC = [
    "Facture",
    "Justificatif",
    "Assurance",
    "Contrat",
    "Autre",
  ];

  const [docs, setDocs] = useState<Doc[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [category, setCategory] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [signedUrls, setSignedUrls] = useState<Record<string, string>>({});

  // Les anciens documents ont pu être enregistrés avec un lien public complet
  // (avant que le dossier de stockage soit passé en privé). On récupère juste
  // le chemin du fichier dans les deux cas pour pouvoir générer un lien
  // temporaire sécurisé.
  function toStoragePath(fileUrl: string) {
    const marker = "/agency-documents/";
    const idx = fileUrl.indexOf(marker);
    return idx === -1 ? fileUrl : fileUrl.slice(idx + marker.length);
  }

  async function viewDoc(fileUrl: string) {
    const path = toStoragePath(fileUrl);
    if (signedUrls[path]) {
      window.open(signedUrls[path], "_blank");
      return;
    }
    const { data } = await supabase.storage
      .from("agency-documents")
      .createSignedUrl(path, 300);
    if (data?.signedUrl) {
      setSignedUrls((prev) => ({ ...prev, [path]: data.signedUrl }));
      window.open(data.signedUrl, "_blank");
    }
  }

  const loadDocs = useCallback(async () => {
    const { data } = await supabase
      .from("agency_documents")
      .select()
      .eq("agency_id", agencyId)
      .order("created_at", { ascending: false });
    setDocs((data as Doc[]) ?? []);
    setLoading(false);
  }, [agencyId]);

  useEffect(() => {
    loadDocs();
  }, [loadDocs]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!file || !category) {
      setError(t("ag_docs_fill_required"));
      return;
    }

    setSubmitting(true);

    const path = `${agencyId}/${Date.now()}-${file.name}`;
    const { error: uploadError } = await supabase.storage
      .from("agency-documents")
      .upload(path, file);

    if (uploadError) {
      setSubmitting(false);
      setError(t("ag_docs_upload_fail"));
      return;
    }

    const { error: insertError } = await supabase
      .from("agency_documents")
      .insert({
        agency_id: agencyId,
        name: file.name,
        category,
        file_url: path,
      });

    setSubmitting(false);

    if (insertError) {
      setError(t("ag_docs_save_fail"));
      return;
    }

    setFile(null);
    setCategory("");
    setOpen(false);
    loadDocs();
  }

  async function deleteDoc(id: string) {
    await supabase.from("agency_documents").delete().eq("id", id);
    loadDocs();
  }

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
        <h3 className="text-sm font-semibold text-gray-900">
          {t("ag_common_how")}
        </h3>
        <p className="mt-2 text-sm text-gray-600">
          {t("ag_docs_explain")}
        </p>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button className="text-white" style={{ backgroundColor: "#D97706" }}>
            + {t("ag_docs_add")}
          </Button>
        </DialogTrigger>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{t("ag_docs_add")}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label>{t("ag_addveh_category")}</Label>
              <Select value={category} onValueChange={setCategory}>
                <SelectTrigger>
                  <SelectValue placeholder={t("ag_common_choose")} />
                </SelectTrigger>
                <SelectContent>
                  {CATEGORIES_DOC.map((c) => (
                    <SelectItem key={c} value={c}>
                      {c}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="doc-file">{t("ag_docs_file")}</Label>
              <Input
                id="doc-file"
                type="file"
                onChange={(e) => setFile(e.target.files?.[0] ?? null)}
              />
            </div>
            {error && (
              <p className="text-sm font-medium" style={{ color: "#B8442B" }}>
                {error}
              </p>
            )}
            <Button
              type="submit"
              disabled={submitting}
              className="w-full text-white"
              style={{ backgroundColor: "#D97706" }}
            >
              {submitting ? t("ag_common_sending") : t("ag_docs_add_short")}
            </Button>
          </form>
        </DialogContent>
      </Dialog>

      {loading ? (
        <p className="text-gray-500">{t("ag_common_loading")}</p>
      ) : docs.length === 0 ? (
        <p className="text-gray-500">{t("ag_docs_empty")}</p>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white shadow-sm">
          <table className="w-full text-sm">
            <thead className="border-b border-gray-200 bg-gray-50 text-left text-gray-500">
              <tr>
                <th className="px-4 py-3 font-medium">{t("ag_docs_name")}</th>
                <th className="px-4 py-3 font-medium">{t("ag_addveh_category")}</th>
                <th className="px-4 py-3 font-medium">{t("ag_common_date")}</th>
                <th className="px-4 py-3 font-medium"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {docs.map((d) => (
                <tr key={d.id} className="text-gray-700">
                  <td className="px-4 py-3 font-medium">
                    <button
                      type="button"
                      onClick={() => viewDoc(d.file_url)}
                      className="hover:underline"
                      style={{ color: "#D97706" }}
                    >
                      {d.name}
                    </button>
                  </td>
                  <td className="px-4 py-3">
                    <Badge className="bg-blue-100 text-blue-700">
                      {d.category}
                    </Badge>
                  </td>
                  <td className="px-4 py-3">
                    {new Date(d.created_at).toLocaleDateString("fr-FR")}
                  </td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => deleteDoc(d.id)}
                      className="text-sm font-medium text-red-600 hover:text-red-700"
                    >
                      {t("ag_common_delete")}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function MaintenanceTab({
  agencyId,
  vehicles,
}: {
  agencyId: string;
  vehicles: Vehicle[];
}) {
  const { t } = useLanguage();
  type MaintenanceRecord = {
    id: string;
    vehicle_id: string;
    mileage: number | null;
    insurance_expiry: string | null;
    technical_visit_expiry: string | null;
    vignette_expiry: string | null;
    last_oil_change: string | null;
    notes: string | null;
  };

  const [records, setRecords] = useState<MaintenanceRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [selectedVehicleId, setSelectedVehicleId] = useState("");

  const [form, setForm] = useState({
    mileage: "",
    insurance_expiry: "",
    technical_visit_expiry: "",
    vignette_expiry: "",
    last_oil_change: "",
    notes: "",
  });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const loadRecords = useCallback(async () => {
    const { data } = await supabase
      .from("vehicle_maintenance")
      .select()
      .eq("agency_id", agencyId);
    setRecords((data as MaintenanceRecord[]) ?? []);
    setLoading(false);
  }, [agencyId]);

  useEffect(() => {
    loadRecords();
  }, [loadRecords]);

  function update<K extends keyof typeof form>(key: K, value: string) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  function openFor(vehicleId: string) {
    const existing = records.find((r) => r.vehicle_id === vehicleId);
    setForm({
      mileage: existing?.mileage?.toString() ?? "",
      insurance_expiry: existing?.insurance_expiry ?? "",
      technical_visit_expiry: existing?.technical_visit_expiry ?? "",
      vignette_expiry: existing?.vignette_expiry ?? "",
      last_oil_change: existing?.last_oil_change ?? "",
      notes: existing?.notes ?? "",
    });
    setSelectedVehicleId(vehicleId);
    setOpen(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    const { error: upsertError } = await supabase
      .from("vehicle_maintenance")
      .upsert(
        {
          vehicle_id: selectedVehicleId,
          agency_id: agencyId,
          mileage: form.mileage ? parseInt(form.mileage, 10) : null,
          insurance_expiry: form.insurance_expiry || null,
          technical_visit_expiry: form.technical_visit_expiry || null,
          vignette_expiry: form.vignette_expiry || null,
          last_oil_change: form.last_oil_change || null,
          notes: form.notes || null,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "vehicle_id" }
      );

    setSubmitting(false);

    if (upsertError) {
      setError(t("ag_common_generic_error"));
      return;
    }

    setOpen(false);
    loadRecords();
  }

  function daysUntil(dateStr: string | null): number | null {
    if (!dateStr) return null;
    const target = new Date(dateStr);
    const now = new Date();
    return Math.ceil((target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
  }

  function expiryBadge(dateStr: string | null) {
    const d = daysUntil(dateStr);
    if (d === null) {
      return <Badge className="bg-gray-100 text-gray-500">{t("ag_maint_not_set")}</Badge>;
    }
    if (d < 0) {
      return <Badge className="bg-red-100 text-red-700">{t("ag_maint_expired")}</Badge>;
    }
    if (d <= 30) {
      return (
        <Badge className="bg-amber-100 text-amber-700">
          {t("ag_maint_in")} {d} {t("ag_maint_days")}
        </Badge>
      );
    }
    return <Badge className="bg-green-100 text-green-700">{dateStr}</Badge>;
  }

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
        <h3 className="text-sm font-semibold text-gray-900">
          {t("ag_common_how")}
        </h3>
        <p className="mt-2 text-sm text-gray-600">
          {t("ag_maint_explain")}
        </p>
      </div>

      {loading ? (
        <p className="text-gray-500">{t("ag_common_loading")}</p>
      ) : vehicles.length === 0 ? (
        <p className="text-gray-500">{t("ag_fleet_empty")}</p>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {vehicles.map((v) => {
            const record = records.find((r) => r.vehicle_id === v.id);
            return (
              <div
                key={v.id}
                className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
              >
                <h4 className="font-semibold text-gray-900">
                  {v.brand} {v.model}
                </h4>
                <p className="text-sm text-gray-500">{v.plate}</p>

                <div className="mt-4 space-y-2 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-500">{t("ag_maint_mileage")}</span>
                    <span className="font-medium text-gray-900">
                      {record?.mileage
                        ? `${record.mileage.toLocaleString("fr-FR")} km`
                        : "—"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-500">{t("ag_maint_insurance")}</span>
                    {expiryBadge(record?.insurance_expiry ?? null)}
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-500">{t("ag_maint_technical_visit")}</span>
                    {expiryBadge(record?.technical_visit_expiry ?? null)}
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-500">{t("ag_maint_vignette")}</span>
                    {expiryBadge(record?.vignette_expiry ?? null)}
                  </div>
                </div>

                <Button
                  variant="outline"
                  onClick={() => openFor(v.id)}
                  className="mt-4 w-full"
                >
                  {t("ag_maint_update")}
                </Button>
              </div>
            );
          })}
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{t("ag_maint_dialog_title")}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="m-mileage">{t("ag_maint_current_mileage")}</Label>
              <Input
                id="m-mileage"
                type="number"
                value={form.mileage}
                onChange={(e) => update("mileage", e.target.value)}
                placeholder="45000"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="m-insurance">{t("ag_maint_insurance_expiry")}</Label>
              <Input
                id="m-insurance"
                type="date"
                value={form.insurance_expiry}
                onChange={(e) => update("insurance_expiry", e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="m-visite">{t("ag_maint_technical_expiry")}</Label>
              <Input
                id="m-visite"
                type="date"
                value={form.technical_visit_expiry}
                onChange={(e) =>
                  update("technical_visit_expiry", e.target.value)
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="m-vignette">{t("ag_maint_vignette_expiry")}</Label>
              <Input
                id="m-vignette"
                type="date"
                value={form.vignette_expiry}
                onChange={(e) => update("vignette_expiry", e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="m-oil">{t("ag_maint_oil_change")}</Label>
              <Input
                id="m-oil"
                type="date"
                value={form.last_oil_change}
                onChange={(e) => update("last_oil_change", e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="m-notes">{t("ag_common_notes_optional")}</Label>
              <Input
                id="m-notes"
                value={form.notes}
                onChange={(e) => update("notes", e.target.value)}
                placeholder="Ex : plaquettes de frein à changer"
              />
            </div>
            {error && (
              <p className="text-sm font-medium" style={{ color: "#B8442B" }}>
                {error}
              </p>
            )}
            <Button
              type="submit"
              disabled={submitting}
              className="w-full text-white"
              style={{ backgroundColor: "#D97706" }}
            >
              {submitting ? "Enregistrement…" : "Enregistrer"}
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function CalendarTab({
  agencyId,
  vehicles,
  bookings,
}: {
  agencyId: string;
  vehicles: Vehicle[];
  bookings: Booking[];
}) {
  const { t } = useLanguage();
  const today = new Date();
  const [monthOffset, setMonthOffset] = useState(0);
  const [blocks, setBlocks] = useState<{ id: string; vehicle_id: string; start_date: string; end_date: string }[]>([]);
  const [loadingBlocks, setLoadingBlocks] = useState(true);
  const [savingKey, setSavingKey] = useState<string | null>(null);

  const loadBlocks = useCallback(async () => {
    const { data } = await supabase
      .from("unavailability")
      .select("id, vehicle_id, start_date, end_date")
      .eq("agency_id", agencyId);
    setBlocks((data as typeof blocks) ?? []);
    setLoadingBlocks(false);
  }, [agencyId]);

  useEffect(() => {
    loadBlocks();
  }, [loadBlocks]);

  const viewDate = new Date(today.getFullYear(), today.getMonth() + monthOffset, 1);
  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);

  function dateStrFor(day: number): string {
    return `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
  }

  function isBooked(vehicleId: string, day: number): boolean {
    const dateStr = dateStrFor(day);
    return bookings.some(
      (b) =>
        b.vehicle_id === vehicleId &&
        b.status !== "cancelled" &&
        b.start_date <= dateStr &&
        b.end_date >= dateStr
    );
  }

  function blockFor(vehicleId: string, day: number) {
    const dateStr = dateStrFor(day);
    return blocks.find(
      (bl) => bl.vehicle_id === vehicleId && bl.start_date <= dateStr && bl.end_date >= dateStr
    );
  }

  async function handleDayClick(vehicleId: string, day: number) {
    if (isBooked(vehicleId, day)) {
      alert(t("ag_calendar_already_booked_alert"));
      return;
    }
    const dateStr = dateStrFor(day);
    const key = `${vehicleId}-${dateStr}`;
    const existing = blockFor(vehicleId, day);
    setSavingKey(key);

    if (existing) {
      await supabase.from("unavailability").delete().eq("id", existing.id);
    } else {
      await supabase.from("unavailability").insert({
        agency_id: agencyId,
        vehicle_id: vehicleId,
        start_date: dateStr,
        end_date: dateStr,
        reason: "Bloqu\u00e9 manuellement par l'agence",
      });
    }

    await loadBlocks();
    setSavingKey(null);
  }

  const monthLabel = viewDate.toLocaleDateString("fr-FR", {
    month: "long",
    year: "numeric",
  });

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
        <h3 className="text-sm font-semibold text-gray-900">
          {t("ag_common_how")}
        </h3>
        <p className="mt-2 text-sm text-gray-600">
          {t("ag_calendar_explain")}
        </p>
      </div>

      <div className="flex items-center justify-between">
        <Button
          variant="outline"
          onClick={() => setMonthOffset((m) => m - 1)}
        >
          ← {t("ag_calendar_prev_month")}
        </Button>
        <p className="text-lg font-semibold capitalize text-gray-900">
          {monthLabel}
        </p>
        <Button
          variant="outline"
          onClick={() => setMonthOffset((m) => m + 1)}
        >
          {t("ag_calendar_next_month")} →
        </Button>
      </div>

      {vehicles.length === 0 ? (
        <p className="text-gray-500">{t("ag_fleet_empty")}</p>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white shadow-sm">
          <table className="w-full text-xs">
            <thead className="border-b border-gray-200 bg-gray-50 text-left text-gray-500">
              <tr>
                <th className="sticky left-0 bg-gray-50 px-3 py-2 font-medium">
                  {t("ag_addbook_vehicle")}
                </th>
                {days.map((d) => (
                  <th key={d} className="px-1 py-2 text-center font-medium">
                    {d}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {vehicles.map((v) => (
                <tr key={v.id}>
                  <td className="sticky left-0 whitespace-nowrap bg-white px-3 py-2 font-medium text-gray-900">
                    {v.brand} {v.model}
                  </td>
                  {days.map((d) => {
                    const booked = isBooked(v.id, d);
                    const blocked = !booked && !!blockFor(v.id, d);
                    const key = `${v.id}-${dateStrFor(d)}`;
                    return (
                      <td key={d} className="px-1 py-2 text-center">
                        <button
                          type="button"
                          onClick={() => handleDayClick(v.id, d)}
                          disabled={savingKey === key || loadingBlocks}
                          className="inline-block h-4 w-4 rounded-sm disabled:opacity-50"
                          style={{
                            backgroundColor: booked
                              ? "#D97706"
                              : blocked
                              ? "#9CA3AF"
                              : "#86EFAC",
                          }}
                          title={
                            booked
                              ? t("ag_calendar_tooltip_booked")
                              : blocked
                              ? t("ag_calendar_tooltip_blocked")
                              : t("ag_calendar_tooltip_available")
                          }
                        />
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="flex items-center gap-6 text-sm text-gray-600">
        <div className="flex items-center gap-2">
          <span
            className="inline-block h-4 w-4 rounded-sm"
            style={{ backgroundColor: "#86EFAC" }}
          />
          {t("ag_calendar_legend_available")}
        </div>
        <div className="flex items-center gap-2">
          <span
            className="inline-block h-4 w-4 rounded-sm"
            style={{ backgroundColor: "#D97706" }}
          />
          {t("ag_calendar_legend_booked")}
        </div>
        <div className="flex items-center gap-2">
          <span
            className="inline-block h-4 w-4 rounded-sm"
            style={{ backgroundColor: "#9CA3AF" }}
          />
          {t("ag_calendar_legend_blocked")}
        </div>
      </div>
    </div>
  );
}

function NarsaTab({
  agencyId,
  vehicles,
  bookings,
}: {
  agencyId: string;
  vehicles: Vehicle[];
  bookings: Booking[];
}) {
  const { t } = useLanguage();
  type Fine = {
    id: string;
    vehicle_id: string;
    fine_date: string;
    amount: number;
    description: string | null;
    matched_booking_id: string | null;
  };

  const [fines, setFines] = useState<Fine[]>([]);
  const [loading, setLoading] = useState(true);
  const [copiedPlate, setCopiedPlate] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [selectedVehicleId, setSelectedVehicleId] = useState("");

  const [form, setForm] = useState({
    fine_date: "",
    amount: "",
    description: "",
  });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const loadFines = useCallback(async () => {
    const { data } = await supabase
      .from("fines")
      .select()
      .eq("agency_id", agencyId)
      .order("fine_date", { ascending: false });
    setFines((data as Fine[]) ?? []);
    setLoading(false);
  }, [agencyId]);

  useEffect(() => {
    loadFines();
  }, [loadFines]);

  async function copyPlate(plate: string) {
    try {
      await navigator.clipboard.writeText(plate);
      setCopiedPlate(plate);
      setTimeout(() => setCopiedPlate(null), 2000);
    } catch {
      setCopiedPlate(null);
    }
  }

  function update<K extends keyof typeof form>(key: K, value: string) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  function findMatchingBooking(vehicleId: string, fineDate: string): string | null {
    const match = bookings.find(
      (b) =>
        b.vehicle_id === vehicleId &&
        b.start_date <= fineDate &&
        b.end_date >= fineDate
    );
    return match ? match.id : null;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!selectedVehicleId || !form.fine_date || !form.amount) {
      setError(t("ag_narsa_fill_required"));
      return;
    }

    setSubmitting(true);

    const matchedBookingId = findMatchingBooking(selectedVehicleId, form.fine_date);

    const { error: insertError } = await supabase.from("fines").insert({
      agency_id: agencyId,
      vehicle_id: selectedVehicleId,
      fine_date: form.fine_date,
      amount: parseFloat(form.amount),
      description: form.description || null,
      matched_booking_id: matchedBookingId,
    });

    setSubmitting(false);

    if (insertError) {
      setError(t("ag_common_generic_error"));
      return;
    }

    setForm({ fine_date: "", amount: "", description: "" });
    setSelectedVehicleId("");
    setOpen(false);
    loadFines();
  }

  function vehicleLabel(vehicleId: string): string {
    const v = vehicles.find((v) => v.id === vehicleId);
    return v ? `${v.brand} ${v.model} — ${v.plate}` : t("ag_narsa_unknown_vehicle");
  }

  function bookingLabel(bookingId: string | null): string {
    if (!bookingId) return t("ag_narsa_no_matching_booking");
    const b = bookings.find((b) => b.id === bookingId);
    return b ? `${b.customer_name} (${b.start_date} → ${b.end_date})` : "—";
  }

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
        <h3 className="text-sm font-semibold text-gray-900">
          {t("ag_common_how")}
        </h3>
        <p className="mt-2 text-sm text-gray-600">
          {t("ag_narsa_explain")}
        </p>
      </div>

      <div>
        <h3 className="mb-3 text-sm font-semibold text-gray-900">
          {t("ag_narsa_your_vehicles")}
        </h3>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {vehicles.map((v) => (
            <div
              key={v.id}
              className="flex items-center justify-between rounded-xl border border-gray-200 bg-white p-4 shadow-sm"
            >
              <div>
                <p className="font-medium text-gray-900">
                  {v.brand} {v.model}
                </p>
                <p className="text-sm text-gray-500">{v.plate}</p>
              </div>
              <Button
                variant="outline"
                onClick={() => copyPlate(v.plate)}
                className="text-sm"
              >
                {copiedPlate === v.plate ? t("ag_narsa_copied") : t("ag_narsa_copy")}
              </Button>
            </div>
          ))}
        </div>
      </div>

      <div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button className="text-white" style={{ backgroundColor: "#D97706" }}>
              + {t("ag_narsa_add_fine")}
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-lg">
            <DialogHeader>
              <DialogTitle>{t("ag_narsa_add_fine")}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label>{t("ag_addbook_vehicle")}</Label>
                <Select
                  value={selectedVehicleId}
                  onValueChange={setSelectedVehicleId}
                >
                  <SelectTrigger>
                    <SelectValue placeholder={t("ag_addbook_choose_vehicle")} />
                  </SelectTrigger>
                  <SelectContent>
                    {vehicles.map((v) => (
                      <SelectItem key={v.id} value={v.id}>
                        {v.brand} {v.model} — {v.plate}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="f-date">{t("ag_narsa_fine_date")}</Label>
                <Input
                  id="f-date"
                  type="date"
                  value={form.fine_date}
                  onChange={(e) => update("fine_date", e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="f-amount">{t("ag_narsa_amount")}</Label>
                <Input
                  id="f-amount"
                  type="number"
                  value={form.amount}
                  onChange={(e) => update("amount", e.target.value)}
                  placeholder="300"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="f-desc">{t("ag_common_description_optional")}</Label>
                <Input
                  id="f-desc"
                  value={form.description}
                  onChange={(e) => update("description", e.target.value)}
                  placeholder="Ex : excès de vitesse"
                />
              </div>
              {error && (
                <p className="text-sm font-medium" style={{ color: "#B8442B" }}>
                  {error}
                </p>
              )}
              <Button
                type="submit"
                disabled={submitting}
                className="w-full text-white"
                style={{ backgroundColor: "#D97706" }}
              >
                {submitting ? t("ag_common_saving") : t("ag_common_save")}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {loading ? (
        <p className="text-gray-500">{t("ag_common_loading")}</p>
      ) : fines.length === 0 ? (
        <p className="text-gray-500">{t("ag_narsa_empty")}</p>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white shadow-sm">
          <table className="w-full text-sm">
            <thead className="border-b border-gray-200 bg-gray-50 text-left text-gray-500">
              <tr>
                <th className="px-4 py-3 font-medium">{t("ag_addbook_vehicle")}</th>
                <th className="px-4 py-3 font-medium">{t("ag_common_date")}</th>
                <th className="px-4 py-3 font-medium">{t("ag_narsa_amount")}</th>
                <th className="px-4 py-3 font-medium">{t("ag_common_description")}</th>
                <th className="px-4 py-3 font-medium">{t("ag_narsa_linked_booking")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {fines.map((f) => (
                <tr key={f.id} className="text-gray-700">
                  <td className="px-4 py-3 font-medium">
                    {vehicleLabel(f.vehicle_id)}
                  </td>
                  <td className="px-4 py-3">{f.fine_date}</td>
                  <td className="px-4 py-3 font-semibold">
                    {Number(f.amount).toLocaleString("fr-FR")} MAD
                  </td>
                  <td className="px-4 py-3">{f.description ?? "—"}</td>
                  <td className="px-4 py-3">
                    <Badge
                      className={
                        f.matched_booking_id
                          ? "bg-green-100 text-green-700"
                          : "bg-gray-100 text-gray-600"
                      }
                    >
                      {bookingLabel(f.matched_booking_id)}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function FleetTab({
  agencyId,
  vehicles,
  onChanged,
}: {
  agencyId: string;
  vehicles: Vehicle[];
  onChanged: () => void;
}) {
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);

  async function toggleStatus(v: Vehicle) {
    const newStatus = v.status === "available" ? "unavailable" : "available";
    await supabase
      .from("vehicles")
      .update({ status: newStatus })
      .eq("id", v.id);
    onChanged();
  }

  async function deleteVehicle(id: string) {
    await supabase.from("vehicles").delete().eq("id", id);
    onChanged();
  }

  return (
    <div>
      <div className="mb-6">
        <AddVehicleDialog
          agencyId={agencyId}
          open={open}
          setOpen={setOpen}
          onAdded={onChanged}
        />
      </div>

      {vehicles.length === 0 ? (
        <p className="text-gray-500">{t("ag_fleet_empty")}</p>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {vehicles.map((v) => (
            <div
              key={v.id}
              className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
            >
              {v.photos && v.photos.length > 0 ? (
                <img
                  src={v.photos[0]}
                  alt={`${v.brand} ${v.model}`}
                  className="mb-4 h-40 w-full rounded-lg object-cover"
                />
              ) : (
                <div className="mb-4 flex h-40 w-full items-center justify-center rounded-lg bg-gray-100 text-sm text-gray-400">
                  {t("ag_fleet_no_photo")}
                </div>
              )}
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">
                    {v.brand} {v.model}
                  </h3>
                  <p className="text-sm text-gray-500">{v.year}</p>
                </div>
                <button onClick={() => toggleStatus(v)}>
                  <Badge
                    className={
                      v.status === "available"
                        ? "bg-green-100 text-green-700 hover:bg-green-200"
                        : "bg-gray-200 text-gray-600 hover:bg-gray-300"
                    }
                  >
                    {v.status === "available" ? t("ag_fleet_available") : t("ag_fleet_unavailable")}
                  </Badge>
                </button>
              </div>
              <div className="mt-4 space-y-1 text-sm text-gray-600">
                <p>
                  {v.category} &middot; {v.transmission} &middot; {v.fuel} &middot; {v.seats} {t("ag_fleet_seats")}
                </p>
                <p>{t("ag_fleet_plate")} : {v.plate}</p>
              </div>
              <div className="mt-4 flex items-center justify-between">
                <div>
                  <span className="text-xl font-bold text-gray-900">
                    {Number(v.price_per_day).toLocaleString("fr-FR")}
                  </span>
                  <span className="text-sm text-gray-500"> MAD/{t("ag_fleet_per_day")}</span>
                </div>
                <button
                  onClick={() => deleteVehicle(v.id)}
                  className="text-sm font-medium text-red-600 hover:text-red-700"
                >
                  {t("ag_common_delete")}
                </button>
              </div>
              <p className="mt-2 text-xs text-gray-400">
                {t("ag_fleet_deposit")} : {Number(v.deposit).toLocaleString("fr-FR")} MAD
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function AddVehicleDialog({
  agencyId,
  open,
  setOpen,
  onAdded,
}: {
  agencyId: string;
  open: boolean;
  setOpen: (v: boolean) => void;
  onAdded: () => void;
}) {
  const { t } = useLanguage();
  const [form, setForm] = useState({
    brand: "",
    model: "",
    year: "",
    plate: "",
    category: "",
    transmission: "",
    fuel: "",
    seats: "",
    price_per_day: "",
    deposit: "",
  });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [photoFiles, setPhotoFiles] = useState<File[]>([]);
  const [chauffeurAvailable, setChauffeurAvailable] = useState(false);
  const [chauffeurPrice, setChauffeurPrice] = useState("");

  function update<K extends keyof typeof form>(key: K, value: string) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (
      !form.brand ||
      !form.model ||
      !form.year ||
      !form.plate ||
      !form.category ||
      !form.transmission ||
      !form.fuel ||
      !form.seats ||
      !form.price_per_day ||
      !form.deposit
    ) {
      setError(t("ag_addveh_fill_all"));
      return;
    }
    setSubmitting(true);

    const { data: inserted, error: insertError } = await supabase
      .from("vehicles")
      .insert({
        agency_id: agencyId,
        brand: form.brand,
        model: form.model,
        year: parseInt(form.year, 10),
        plate: form.plate,
        category: form.category,
        transmission: form.transmission,
        fuel: form.fuel,
        seats: parseInt(form.seats, 10),
        price_per_day: parseFloat(form.price_per_day),
        deposit: parseFloat(form.deposit),
        status: "available",
        chauffeur_available: chauffeurAvailable,
        chauffeur_price_per_day: chauffeurAvailable && chauffeurPrice ? parseFloat(chauffeurPrice) : null,
      })
      .select()
      .single();

    if (insertError) {
      setSubmitting(false);
      setError(insertError.message);
      return;
    }

    if (photoFiles.length > 0 && inserted) {
      const urls: string[] = [];
      for (let i = 0; i < photoFiles.length; i++) {
        const file = photoFiles[i];
        const ext = file.name.split(".").pop();
        const path = `${inserted.id}/${Date.now()}-${i}.${ext}`;

        const { error: uploadError } = await supabase.storage
          .from("vehicle-photos")
          .upload(path, file);

        if (!uploadError) {
          const { data: publicUrlData } = supabase.storage
            .from("vehicle-photos")
            .getPublicUrl(path);
          urls.push(publicUrlData.publicUrl);
        }
      }

      if (urls.length > 0) {
        const { error: photoUpdateError } = await supabase
          .from("vehicles")
          .update({ photos: urls })
          .eq("id", inserted.id)
          .select();

        if (photoUpdateError) {
          setError(
            `${t("ag_addveh_photo_upload_fail")} ${photoUpdateError.message}`
          );
        }
      }
    }

    setSubmitting(false);
    setForm({
      brand: "",
      model: "",
      year: "",
      plate: "",
      category: "",
      transmission: "",
      fuel: "",
      seats: "",
      price_per_day: "",
      deposit: "",
    });
    setPhotoFiles([]);
    setOpen(false);
    onAdded();
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          className="text-white"
          style={{ backgroundColor: "#D97706" }}
        >
          + {t("ag_addveh_add_button")}
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{t("ag_addveh_title")}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="v-brand">{t("ag_addveh_brand")}</Label>
              <Input
                id="v-brand"
                value={form.brand}
                onChange={(e) => update("brand", e.target.value)}
                placeholder="Renault"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="v-model">{t("ag_addveh_model")}</Label>
              <Input
                id="v-model"
                value={form.model}
                onChange={(e) => update("model", e.target.value)}
                placeholder="Clio 5"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="v-year">{t("ag_addveh_year")}</Label>
              <Input
                id="v-year"
                type="number"
                value={form.year}
                onChange={(e) => update("year", e.target.value)}
                placeholder="2023"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="v-plate">{t("ag_addveh_plate")}</Label>
              <Input
                id="v-plate"
                value={form.plate}
                onChange={(e) => update("plate", e.target.value)}
                placeholder="12345-A-6"
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label>{t("ag_addveh_category")}</Label>
            <Select
              value={form.category}
              onValueChange={(v) => update("category", v)}
            >
              <SelectTrigger>
                <SelectValue placeholder={t("ag_common_choose")} />
              </SelectTrigger>
              <SelectContent>
                {CATEGORIES.map((c) => (
                  <SelectItem key={c} value={c}>
                    {c}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>{t("ag_addveh_transmission")}</Label>
              <Select
                value={form.transmission}
                onValueChange={(v) => update("transmission", v)}
              >
                <SelectTrigger>
                  <SelectValue placeholder={t("ag_common_choose")} />
                </SelectTrigger>
                <SelectContent>
                  {TRANSMISSIONS.map((tr) => (
                    <SelectItem key={tr} value={tr}>
                      {tr}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>{t("ag_addveh_fuel")}</Label>
              <Select
                value={form.fuel}
                onValueChange={(v) => update("fuel", v)}
              >
                <SelectTrigger>
                  <SelectValue placeholder={t("ag_common_choose")} />
                </SelectTrigger>
                <SelectContent>
                  {FUELS.map((f) => (
                    <SelectItem key={f} value={f}>
                      {f}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="v-seats">{t("ag_addveh_seats")}</Label>
              <Input
                id="v-seats"
                type="number"
                value={form.seats}
                onChange={(e) => update("seats", e.target.value)}
                placeholder="5"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="v-price">{t("ag_addveh_price")}</Label>
              <Input
                id="v-price"
                type="number"
                value={form.price_per_day}
                onChange={(e) => update("price_per_day", e.target.value)}
                placeholder="300"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="v-deposit">{t("ag_addveh_deposit")}</Label>
              <Input
                id="v-deposit"
                type="number"
                value={form.deposit}
                onChange={(e) => update("deposit", e.target.value)}
                placeholder="2000"
              />
            </div>
          </div>
          <div className="space-y-2 rounded-lg border border-gray-200 p-3">
            <label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
              <input
                type="checkbox"
                checked={chauffeurAvailable}
                onChange={(e) => setChauffeurAvailable(e.target.checked)}
                className="h-4 w-4 rounded border-gray-300"
              />
              {t("ag_addveh_chauffeur_checkbox")}
            </label>
            {chauffeurAvailable && (
              <div className="space-y-2 pt-2">
                <Label htmlFor="v-chauffeur-price">{t("ag_addveh_chauffeur_price")}</Label>
                <Input
                  id="v-chauffeur-price"
                  type="number"
                  value={chauffeurPrice}
                  onChange={(e) => setChauffeurPrice(e.target.value)}
                  placeholder="500"
                />
              </div>
            )}
          </div>
          <div className="space-y-2">
            <Label htmlFor="v-photos">{t("ag_addveh_photos")}</Label>
            <Input
              id="v-photos"
              type="file"
              accept="image/*"
              multiple
              onChange={(e) => {
                const files = e.target.files ? Array.from(e.target.files) : [];
                setPhotoFiles(files);
              }}
            />
            {photoFiles.length > 0 && (
              <p className="text-xs text-gray-500">
                {photoFiles.length} {t("ag_addveh_photos_selected")}
              </p>
            )}
          </div>
          {error && (
            <p className="text-sm font-medium" style={{ color: "#B8442B" }}>
              {error}
            </p>
          )}
          <Button
            type="submit"
            className="w-full text-white"
            style={{ backgroundColor: "#D97706" }}
            disabled={submitting}
          >
            {submitting ? t("ag_addveh_adding") : t("ag_addveh_submit")}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function BookingsTab({
  agencyId,
  vehicles,
  bookings,
  onChanged,
}: {
  agencyId: string;
  vehicles: Vehicle[];
  bookings: Booking[];
  onChanged: () => void;
}) {
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);

  const statusLabel: Record<string, string> = {
    pending: t("ag_status_pending"),
    confirmed: t("ag_status_confirmed"),
    cancelled: t("ag_status_cancelled"),
  };
  const statusColor: Record<string, string> = {
    pending: "bg-amber-100 text-amber-700",
    confirmed: "bg-green-100 text-green-700",
    cancelled: "bg-red-100 text-red-700",
  };
  const statusIcon: Record<string, ReactNode> = {
    pending: <Clock className="h-3.5 w-3.5" />,
    confirmed: <CheckCircle2 className="h-3.5 w-3.5" />,
    cancelled: <XCircle className="h-3.5 w-3.5" />,
  };
  const sourceLabel: Record<string, string> = {
    comparateur: t("ag_source_comparateur"),
    direct: t("ag_source_direct"),
  };
  const sourceColor: Record<string, string> = {
    comparateur: "bg-blue-100 text-blue-700",
    direct: "bg-gray-100 text-gray-600",
  };

  const countByStatus = {
    pending: bookings.filter((b) => b.status === "pending").length,
    confirmed: bookings.filter((b) => b.status === "confirmed").length,
    cancelled: bookings.filter((b) => b.status === "cancelled").length,
  };

  async function handleStatusChange(bookingId: string, newStatus: string) {
    const { error } = await supabase
      .from("bookings")
      .update({ status: newStatus })
      .eq("id", bookingId);
    if (error) {
      alert(t("ag_common_error") + " : " + error.message);
      return;
    }
    onChanged();
  }

  async function handleReportDispute(b: Booking) {
    const reason = window.prompt(t("ag_booking_report_prompt"));
    if (!reason) return;

    const { data: agencyRow } = await supabase
      .from("agencies")
      .select("name, phone")
      .eq("id", agencyId)
      .maybeSingle();

    const { data: refData } = await supabase.rpc("generate_ticket_reference");
    const ref = (refData as string) ?? `TWZ-${Date.now()}`;

    const { error } = await supabase.from("support_tickets").insert({
      reference: ref,
      source: "agence",
      category: "double_reservation",
      contact_name: agencyRow?.name || "Agence",
      contact_phone: agencyRow?.phone ?? null,
      subject: `Litige réservation — ${b.customer_name}`,
      message: `Réservation du ${b.start_date} au ${b.end_date} (${b.id}). ${reason}`,
    });

    if (error) {
      alert(t("ag_common_error") + " : " + error.message);
      return;
    }
    alert(t("ag_booking_report_sent"));
  }

  return (
    <div>
      {countByStatus.pending >= 3 && (
        <div className="mb-6 rounded-xl border border-red-500/40 bg-red-500/10 p-4 shadow-[0_0_15px_rgba(239,68,68,0.15)] backdrop-blur-md">
          <p className="text-sm font-semibold text-red-300">
            &#9888; {t("ag_booking_review_warning_1")} {countByStatus.pending} {t("ag_booking_review_warning_2")}
          </p>
        </div>
      )}

      <div className="mb-6 grid grid-cols-3 gap-4">
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 shadow-[0_0_15px_rgba(245,158,11,0.15)] backdrop-blur-md">
          <div className="flex items-center gap-2 text-amber-300">
            <Clock className="h-4 w-4" />
            <span className="text-xs font-medium">{t("ag_status_pending")}</span>
          </div>
          <p className="mt-1 text-2xl font-bold text-amber-200">{countByStatus.pending}</p>
        </div>
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 shadow-[0_0_15px_rgba(16,185,129,0.15)] backdrop-blur-md">
          <div className="flex items-center gap-2 text-emerald-300">
            <CheckCircle2 className="h-4 w-4" />
            <span className="text-xs font-medium">{t("ag_status_confirmed")}</span>
          </div>
          <p className="mt-1 text-2xl font-bold text-emerald-200">{countByStatus.confirmed}</p>
        </div>
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 shadow-[0_0_15px_rgba(239,68,68,0.15)] backdrop-blur-md">
          <div className="flex items-center gap-2 text-red-300">
            <XCircle className="h-4 w-4" />
            <span className="text-xs font-medium">{t("ag_status_cancelled")}</span>
          </div>
          <p className="mt-1 text-2xl font-bold text-red-200">{countByStatus.cancelled}</p>
        </div>
      </div>

      <div className="mb-6">
        <AddBookingDialog
          agencyId={agencyId}
          vehicles={vehicles}
          open={open}
          setOpen={setOpen}
          onAdded={onChanged}
        />
      </div>

      {bookings.length === 0 ? (
        <p className="text-gray-500">{t("ag_booking_empty")}</p>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white shadow-sm">
          <table className="w-full text-sm">
            <thead className="border-b border-gray-200 bg-gray-50 text-left text-gray-500">
              <tr>
                <th className="px-4 py-3 font-medium">{t("ag_booking_col_client")}</th>
                <th className="px-4 py-3 font-medium">{t("ag_booking_col_phone")}</th>
                <th className="px-4 py-3 font-medium">{t("ag_booking_col_from")}</th>
                <th className="px-4 py-3 font-medium">{t("ag_booking_col_to")}</th>
                <th className="px-4 py-3 font-medium">{t("ag_booking_col_price")}</th>
                <th className="px-4 py-3 font-medium">{t("ag_booking_col_source")}</th>
                <th className="px-4 py-3 font-medium">{t("ag_booking_col_status")}</th>
                <th className="px-4 py-3 font-medium">{t("ag_booking_col_contract")}</th>
                <th className="px-4 py-3 font-medium">{t("ag_booking_col_handover")}</th>
                <th className="px-4 py-3 font-medium">{t("ag_booking_col_action")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {bookings.map((b) => (
                <tr key={b.id} className="text-gray-700">
                  <td className="px-4 py-3 font-medium">{b.customer_name}</td>
                  <td className="px-4 py-3">
                    {b.source === "comparateur" && b.status !== "confirmed" ? (
                      <span className="text-gray-400" title={t("ag_booking_phone_hidden_tooltip")}>
                        &#128274; {t("ag_booking_phone_hidden")}
                      </span>
                    ) : (
                      b.customer_phone ?? "—"
                    )}
                  </td>
                  <td className="px-4 py-3">{b.start_date}</td>
                  <td className="px-4 py-3">{b.end_date}</td>
                  <td className="px-4 py-3 font-semibold">
                    {Number(b.total_price).toLocaleString("fr-FR")} MAD
                  </td>
                  <td className="px-4 py-3">
                    <Badge className={sourceColor[b.source] ?? "bg-gray-100"}>
                      {sourceLabel[b.source] ?? b.source}
                    </Badge>
                  </td>
                  <td className="px-4 py-3">
                    <Badge className={`flex w-fit items-center gap-1 ${statusColor[b.status] ?? "bg-gray-100"}`}>
                      {statusIcon[b.status]}
                      {statusLabel[b.status] ?? b.status}
                    </Badge>
                  </td>
                  <td className="px-4 py-3">
                    <Link
                      href={`/agence/contrat/${b.id}`}
                      target="_blank"
                      className="text-sm font-medium hover:underline"
                      style={{ color: "#D97706" }}
                    >
                      {t("ag_booking_col_contract")}
                    </Link>
                  </td>
                  <td className="px-4 py-3">
                    <Link
                      href={`/agence/etat-des-lieux/${b.id}`}
                      className="text-sm font-medium hover:underline"
                      style={{ color: "#D97706" }}
                    >
                      {t("ag_booking_open")}
                    </Link>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      {b.status === "pending" && (
                        <button
                          onClick={() => handleStatusChange(b.id, "confirmed")}
                          className="rounded border border-green-600 px-2 py-1 text-xs text-green-700 hover:bg-green-50"
                        >
                          {t("ag_booking_confirm")}
                        </button>
                      )}
                      {b.status !== "cancelled" && (
                        <button
                          onClick={() => handleStatusChange(b.id, "cancelled")}
                          className="rounded border border-red-600 px-2 py-1 text-xs text-red-700 hover:bg-red-50"
                        >
                          {t("ag_booking_cancel")}
                        </button>
                      )}
                      <button
                        onClick={() => handleReportDispute(b)}
                        className="rounded border border-gray-300 px-2 py-1 text-xs text-gray-600 hover:bg-gray-50"
                      >
                        {t("ag_booking_report")}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function AddBookingDialog({
  agencyId,
  vehicles,
  open,
  setOpen,
  onAdded,
}: {
  agencyId: string;
  vehicles: Vehicle[];
  open: boolean;
  setOpen: (v: boolean) => void;
  onAdded: () => void;
}) {
  const { t } = useLanguage();
  const emptyForm = {
    customer_name: "",
    customer_phone: "",
    customer_email: "",
    vehicle_id: "",
    start_date: "",
    end_date: "",
    total_price: "",
    source: "direct" as "direct" | "comparateur",
  };
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [blacklistWarning, setBlacklistWarning] = useState<string | null>(null);

  function update<K extends keyof typeof form>(key: K, value: (typeof form)[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  function daysBetween(): number {
    if (!form.start_date || !form.end_date) return 0;
    const s = new Date(form.start_date);
    const e = new Date(form.end_date);
    const diff = Math.round((e.getTime() - s.getTime()) / (1000 * 60 * 60 * 24));
    return Math.max(diff, 1);
  }

  async function checkBlacklist() {
    if (!form.customer_name && !form.customer_phone) {
      setBlacklistWarning(null);
      return;
    }
    const orFilters: string[] = [];
    if (form.customer_name) {
      orFilters.push(`customer_name.ilike.%${form.customer_name}%`);
    }
    if (form.customer_phone) {
      orFilters.push(`customer_phone.ilike.%${form.customer_phone}%`);
    }
    const { data } = await supabase
      .from("blacklist_entries")
      .select("reporting_agency_name, reason")
      .or(orFilters.join(","))
      .limit(1);

    if (data && data.length > 0) {
      setBlacklistWarning(
        `${t("ag_addbook_blacklist_warning")} ${data[0].reporting_agency_name} \u2014 ${t("ag_addbook_blacklist_reason")} : ${data[0].reason}`
      );
    } else {
      setBlacklistWarning(null);
    }
  }

  function handleVehicleChange(vehicleId: string) {
    update("vehicle_id", vehicleId);
    const vehicle = vehicles.find((v) => v.id === vehicleId);
    if (vehicle && form.start_date && form.end_date) {
      const n = daysBetween();
      update("total_price", (n * Number(vehicle.price_per_day)).toString());
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (
      !form.customer_name ||
      !form.start_date ||
      !form.end_date ||
      !form.total_price
    ) {
      setError(t("ag_addbook_fill_required"));
      return;
    }
    setSubmitting(true);
    const { error } = await supabase.from("bookings").insert({
      agency_id: agencyId,
      customer_name: form.customer_name,
      customer_phone: form.customer_phone || null,
      customer_email: form.customer_email || null,
      vehicle_id: form.vehicle_id || null,
      start_date: form.start_date,
      end_date: form.end_date,
      total_price: parseFloat(form.total_price),
      status: "pending",
      source: form.source,
    });
    setSubmitting(false);
    if (error) {
      setError(error.message);
      return;
    }
    setForm(emptyForm);
    setOpen(false);
    onAdded();
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="text-white" style={{ backgroundColor: "#D97706" }}>
          + {t("ag_addbook_new")}
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{t("ag_addbook_new")}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="b-name">{t("ag_addbook_customer_name")}</Label>
            <Input
              id="b-name"
              value={form.customer_name}
              onChange={(e) => update("customer_name", e.target.value)}
              onBlur={checkBlacklist}
              placeholder="Mohamed Alaoui"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="b-phone">{t("ag_addbook_phone")}</Label>
              <Input
                id="b-phone"
                value={form.customer_phone}
                onChange={(e) => update("customer_phone", e.target.value)}
                onBlur={checkBlacklist}
                placeholder="+212 6 12 34 56 78"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="b-email">{t("ag_addbook_email")}</Label>
              <Input
                id="b-email"
                type="email"
                value={form.customer_email}
                onChange={(e) => update("customer_email", e.target.value)}
                placeholder="client@email.com"
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label>{t("ag_addbook_vehicle")}</Label>
            <Select value={form.vehicle_id} onValueChange={handleVehicleChange}>
              <SelectTrigger>
                <SelectValue placeholder={t("ag_addbook_choose_vehicle")} />
              </SelectTrigger>
              <SelectContent>
                {vehicles.map((v) => (
                  <SelectItem key={v.id} value={v.id}>
                    {v.brand} {v.model} &mdash; {v.plate}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="b-start">{t("ag_addbook_start_date")}</Label>
              <Input
                id="b-start"
                type="date"
                value={form.start_date}
                onChange={(e) => {
                  update("start_date", e.target.value);
                }}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="b-end">{t("ag_addbook_end_date")}</Label>
              <Input
                id="b-end"
                type="date"
                value={form.end_date}
                onChange={(e) => {
                  update("end_date", e.target.value);
                }}
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="b-price">{t("ag_addbook_total_price")}</Label>
              <Input
                id="b-price"
                type="number"
                value={form.total_price}
                onChange={(e) => update("total_price", e.target.value)}
                placeholder="1200"
              />
            </div>
            <div className="space-y-2">
              <Label>{t("ag_addbook_source")}</Label>
              <Select
                value={form.source}
                onValueChange={(v) => update("source", v as "direct" | "comparateur")}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="direct">{t("ag_addbook_source_direct")}</SelectItem>
                  <SelectItem value="comparateur">
                    {t("ag_addbook_source_comparateur")}
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          {blacklistWarning && (
            <p
              className="rounded-lg p-3 text-sm font-medium"
              style={{ backgroundColor: "#FEF2F2", color: "#B8442B" }}
            >
              &#9888;&#65039; {blacklistWarning}
            </p>
          )}
          {error && (
            <p className="text-sm font-medium" style={{ color: "#B8442B" }}>
              {error}
            </p>
          )}
          <Button
            type="submit"
            className="w-full text-white"
            style={{ backgroundColor: "#D97706" }}
            disabled={submitting}
          >
            {submitting ? t("ag_addbook_creating") : t("ag_addbook_submit")}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}

const invoicePdfStyles = StyleSheet.create({
  page: { padding: 40, fontSize: 11, fontFamily: "Helvetica" },
  title: { fontSize: 20, marginBottom: 4, color: "#D97706" },
  subtitle: { fontSize: 10, color: "#666", marginBottom: 24 },
  row: { flexDirection: "row", justifyContent: "space-between", marginBottom: 6 },
  label: { color: "#666" },
  value: { fontWeight: 700 },
  table: { marginTop: 20, borderTop: "1px solid #ddd", borderBottom: "1px solid #ddd", paddingVertical: 10 },
  totalRow: { flexDirection: "row", justifyContent: "space-between", marginTop: 16, fontSize: 14 },
  footer: { marginTop: 40, fontSize: 9, color: "#999" },
});

function InvoicePDF({
  agencyName,
  periodLabel,
  invoiceNumber,
  subscriptionAmount,
  commissionAmount,
  reservationCount,
  daysBilled,
  totalAmount,
}: {
  agencyName: string;
  periodLabel: string;
  invoiceNumber: string;
  subscriptionAmount: number;
  commissionAmount: number;
  reservationCount: number;
  daysBilled: number;
  totalAmount: number;
}) {
  return (
    <Document>
      <Page size="A4" style={invoicePdfStyles.page}>
        <Text style={invoicePdfStyles.title}>Twiza Mobility</Text>
        <Text style={invoicePdfStyles.subtitle}>Facture n&deg; {invoiceNumber}</Text>

        <View style={invoicePdfStyles.row}>
          <Text style={invoicePdfStyles.label}>Facture &agrave;</Text>
          <Text style={invoicePdfStyles.value}>{agencyName}</Text>
        </View>
        <View style={invoicePdfStyles.row}>
          <Text style={invoicePdfStyles.label}>P&eacute;riode</Text>
          <Text style={invoicePdfStyles.value}>{periodLabel}</Text>
        </View>

        <View style={invoicePdfStyles.table}>
          <View style={invoicePdfStyles.row}>
            <Text style={invoicePdfStyles.label}>R&eacute;servations Twiza factur&eacute;es</Text>
            <Text style={invoicePdfStyles.value}>{reservationCount}</Text>
          </View>
          <View style={invoicePdfStyles.row}>
            <Text style={invoicePdfStyles.label}>Jours factur&eacute;s</Text>
            <Text style={invoicePdfStyles.value}>{daysBilled}</Text>
          </View>
          <View style={invoicePdfStyles.row}>
            <Text style={invoicePdfStyles.label}>Abonnement mensuel</Text>
            <Text style={invoicePdfStyles.value}>{subscriptionAmount.toLocaleString("fr-FR")} MAD</Text>
          </View>
          <View style={invoicePdfStyles.row}>
            <Text style={invoicePdfStyles.label}>Commission sur r&eacute;servations</Text>
            <Text style={invoicePdfStyles.value}>{commissionAmount.toLocaleString("fr-FR")} MAD</Text>
          </View>
        </View>

        <View style={invoicePdfStyles.totalRow}>
          <Text>Total &agrave; payer</Text>
          <Text>{totalAmount.toLocaleString("fr-FR")} MAD</Text>
        </View>

        <Text style={invoicePdfStyles.footer}>
          Twiza Mobility &mdash; plateforme de mise en relation entre agences de location et clients.
          Cette facture correspond &agrave; l&apos;abonnement et &agrave; la commission dus au titre des
          r&eacute;servations effectu&eacute;es via le comparateur Twiza durant la p&eacute;riode indiqu&eacute;e.
        </Text>
      </Page>
    </Document>
  );
}

function FacturationTab({
  agencyId,
  agencyName,
  bookings,
}: {
  agencyId: string;
  agencyName: string;
  bookings: Booking[];
}) {
  const { t } = useLanguage();
  const SUBSCRIPTION_FEE = 150;
  const COMMISSION_PER_DAY = 30;

  function daysBetween(start: string, end: string): number {
    const s = new Date(start);
    const e = new Date(end);
    const diff = Math.round((e.getTime() - s.getTime()) / (1000 * 60 * 60 * 24));
    return Math.max(diff, 1);
  }

  const byMonth = new Map<string, { count: number; days: number; commission: number }>();
  bookings
    .filter((b) => b.source === "comparateur" && b.status !== "cancelled")
    .forEach((b) => {
      const monthKey = b.start_date.slice(0, 7);
      const days = daysBetween(b.start_date, b.end_date);
      const commission = days * COMMISSION_PER_DAY;
      const existing = byMonth.get(monthKey) ?? { count: 0, days: 0, commission: 0 };
      byMonth.set(monthKey, {
        count: existing.count + 1,
        days: existing.days + days,
        commission: existing.commission + commission,
      });
    });

  const months = Array.from(byMonth.entries()).sort((a, b) => b[0].localeCompare(a[0]));

  const [downloadingMonth, setDownloadingMonth] = useState<string | null>(null);

  async function generateInvoice(monthKey: string, data: { count: number; days: number; commission: number }) {
    setDownloadingMonth(monthKey);
    const periodMonth = `${monthKey}-01`;
    const total = SUBSCRIPTION_FEE + data.commission;

    // On garde une trace de la facture en base (statut "pending" tant que non payée)
    await supabase.from("invoices").upsert(
      {
        agency_id: agencyId,
        period_month: periodMonth,
        subscription_amount: SUBSCRIPTION_FEE,
        commission_amount: data.commission,
        total_amount: total,
        status: "pending",
      },
      { onConflict: "agency_id,period_month" }
    );

    const invoiceNumber = `TWZ-${agencyId.slice(0, 8).toUpperCase()}-${monthKey}`;

    const blob = await pdf(
      <InvoicePDF
        agencyName={agencyName}
        periodLabel={formatMonth(monthKey)}
        invoiceNumber={invoiceNumber}
        subscriptionAmount={SUBSCRIPTION_FEE}
        commissionAmount={data.commission}
        reservationCount={data.count}
        daysBilled={data.days}
        totalAmount={total}
      />
    ).toBlob();

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `facture-twiza-${monthKey}.pdf`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    setDownloadingMonth(null);
  }

  function formatMonth(monthKey: string): string {
    const [y, m] = monthKey.split("-");
    return new Date(Number(y), Number(m) - 1, 1).toLocaleDateString("fr-FR", {
      month: "long",
      year: "numeric",
    });
  }

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
        <h3 className="text-sm font-semibold text-gray-900">{t("ag_common_how")}</h3>
        <p className="mt-2 text-sm text-gray-600">
          Chaque mois : un abonnement fixe de {SUBSCRIPTION_FEE} DH, plus une
          commission de {COMMISSION_PER_DAY} DH par jour de location, uniquement
          sur les réservations venues du comparateur Twiza. Vos clients directs ne
          sont jamais commissionnés.
        </p>
      </div>

      {months.length === 0 ? (
        <p className="text-gray-500">
          Aucune réservation issue du comparateur pour le moment. La facturation
          apparaîtra ici dès la première réservation Twiza.
        </p>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white shadow-sm">
          <table className="w-full text-sm">
            <thead className="border-b border-gray-200 bg-gray-50 text-left text-gray-500">
              <tr>
                <th className="px-4 py-3 font-medium">Mois</th>
                <th className="px-4 py-3 font-medium">Réservations Twiza</th>
                <th className="px-4 py-3 font-medium">Jours facturés</th>
                <th className="px-4 py-3 font-medium">Abonnement</th>
                <th className="px-4 py-3 font-medium">Commission</th>
                <th className="px-4 py-3 font-medium">Total</th>
                <th className="px-4 py-3 font-medium"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {months.map(([monthKey, data]) => (
                <tr key={monthKey} className="text-gray-700">
                  <td className="px-4 py-3 font-medium capitalize">
                    {formatMonth(monthKey)}
                  </td>
                  <td className="px-4 py-3">{data.count}</td>
                  <td className="px-4 py-3">{data.days}</td>
                  <td className="px-4 py-3">{SUBSCRIPTION_FEE} MAD</td>
                  <td className="px-4 py-3">
                    {data.commission.toLocaleString("fr-FR")} MAD
                  </td>
                  <td className="px-4 py-3 font-semibold">
                    {(SUBSCRIPTION_FEE + data.commission).toLocaleString("fr-FR")} MAD
                  </td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => generateInvoice(monthKey, data)}
                      disabled={downloadingMonth === monthKey}
                      className="text-sm font-medium hover:underline disabled:opacity-50"
                      style={{ color: "#D97706" }}
                    >
                      {downloadingMonth === monthKey ? "G&eacute;n&eacute;ration&hellip;" : "T&eacute;l&eacute;charger la facture"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
function RevenusPriveTab({
  confirmedRevenue,
  bookings,
}: {
  confirmedRevenue: number;
  bookings: Booking[];
}) {
  const { t } = useLanguage();
  const confirmed = bookings.filter((b) => b.status === "confirmed");
  const thisMonthKey = new Date().toISOString().slice(0, 7);
  const thisMonthRevenue = confirmed
    .filter((b) => b.start_date.slice(0, 7) === thisMonthKey)
    .reduce((sum, b) => sum + Number(b.total_price), 0);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-gray-900">{t("ag_item_revenus_prive")}</h2>
        <p className="mt-1 text-sm text-gray-500">
          {t("ag_revenus_private_note")}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <p className="text-sm text-gray-500">{t("ag_revenus_total")}</p>
          <p className="mt-2 text-2xl font-semibold text-gray-900">
            {confirmedRevenue.toLocaleString("fr-FR")} MAD
          </p>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <p className="text-sm text-gray-500">{t("ag_revenus_this_month")}</p>
          <p className="mt-2 text-2xl font-semibold text-gray-900">
            {thisMonthRevenue.toLocaleString("fr-FR")} MAD
          </p>
        </div>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <h3 className="mb-4 text-sm font-semibold text-gray-900">
          {t("ag_status_confirmed")} ({confirmed.length})
        </h3>
        {confirmed.length === 0 ? (
          <p className="text-sm text-gray-500">{t("ag_revenus_empty")}</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-gray-200 text-gray-500">
                  <th className="px-4 py-2">{t("ag_addbook_customer_name")}</th>
                  <th className="px-4 py-2">{t("ag_revenus_dates")}</th>
                  <th className="px-4 py-2">{t("ag_revenus_amount")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {confirmed.map((b) => (
                  <tr key={b.id} className="text-gray-700">
                    <td className="px-4 py-3">{b.customer_name}</td>
                    <td className="px-4 py-3">
                      {b.start_date} &rarr; {b.end_date}
                    </td>
                    <td className="px-4 py-3 font-medium">
                      {Number(b.total_price).toLocaleString("fr-FR")} MAD
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

function ExportComptaTab({
  agencyId,
  vehicles,
  bookings,
}: {
  agencyId: string;
  vehicles: Vehicle[];
  bookings: Booking[];
}) {
  const { t } = useLanguage();
  type Expense = {
    id: string;
    vehicle_id: string;
    category: string;
    amount: number;
    expense_date: string;
    notes: string | null;
  };

  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(true);

  const loadExpenses = useCallback(async () => {
    const { data } = await supabase
      .from("vehicle_expenses")
      .select("id, vehicle_id, category, amount, expense_date, notes")
      .eq("agency_id", agencyId)
      .order("expense_date", { ascending: false });
    setExpenses((data as Expense[]) ?? []);
    setLoading(false);
  }, [agencyId]);

  useEffect(() => {
    loadExpenses();
  }, [loadExpenses]);

  function vehicleLabel(vehicleId: string): string {
    const v = vehicles.find((veh) => veh.id === vehicleId);
    return v ? `${v.brand} ${v.model} (${v.plate})` : t("ag_narsa_unknown_vehicle");
  }

  const sales = bookings.filter((b) => b.status === "confirmed");
  const totalSales = sales.reduce((sum, b) => sum + Number(b.total_price), 0);
  const totalExpenses = expenses.reduce((sum, e) => sum + Number(e.amount), 0);

  function downloadCsv(filename: string, headers: string[], rows: (string | number)[][]) {
    const escapeCell = (cell: string | number) => {
      const str = String(cell);
      return str.includes(",") || str.includes('"') || str.includes("\n")
        ? `"${str.replace(/"/g, '""')}"`
        : str;
    };
    const csvContent =
      "\uFEFF" +
      [headers, ...rows].map((row) => row.map(escapeCell).join(",")).join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  function exportSales() {
    downloadCsv(
      `ventes-${new Date().toISOString().slice(0, 10)}.csv`,
      [t("ag_common_date"), t("ag_addbook_customer_name"), t("ag_addbook_vehicle"), t("ag_revenus_amount")],
      sales.map((b) => [
        b.start_date,
        b.customer_name,
        b.vehicle_id ? vehicleLabel(b.vehicle_id) : "—",
        Number(b.total_price),
      ])
    );
  }

  function exportExpenses() {
    downloadCsv(
      `achats-depenses-${new Date().toISOString().slice(0, 10)}.csv`,
      [t("ag_common_date"), t("ag_addbook_vehicle"), t("ag_addveh_category"), t("ag_narsa_amount"), t("ag_common_description")],
      expenses.map((e) => [
        e.expense_date,
        vehicleLabel(e.vehicle_id),
        e.category,
        Number(e.amount),
        e.notes ?? "",
      ])
    );
  }

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
        <h3 className="text-sm font-semibold text-gray-900">{t("ag_common_how")}</h3>
        <p className="mt-2 text-sm text-gray-600">{t("ag_export_explain")}</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <p className="text-sm text-gray-500">{t("ag_export_total_sales")}</p>
          <p className="mt-2 text-2xl font-semibold text-green-700">
            {totalSales.toLocaleString("fr-FR")} MAD
          </p>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <p className="text-sm text-gray-500">{t("ag_export_total_expenses")}</p>
          <p className="mt-2 text-2xl font-semibold text-red-700">
            {totalExpenses.toLocaleString("fr-FR")} MAD
          </p>
        </div>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-gray-900">
            {t("ag_export_sales_title")} ({sales.length})
          </h3>
          <Button
            onClick={exportSales}
            disabled={sales.length === 0}
            className="text-white"
            style={{ backgroundColor: "#D97706" }}
          >
            {t("ag_export_button")}
          </Button>
        </div>
        {sales.length === 0 ? (
          <p className="text-sm text-gray-500">{t("ag_export_sales_empty")}</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-gray-200 text-gray-500">
                  <th className="px-4 py-2">{t("ag_common_date")}</th>
                  <th className="px-4 py-2">{t("ag_addbook_customer_name")}</th>
                  <th className="px-4 py-2">{t("ag_addbook_vehicle")}</th>
                  <th className="px-4 py-2">{t("ag_revenus_amount")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {sales.map((b) => (
                  <tr key={b.id} className="text-gray-700">
                    <td className="px-4 py-3">{b.start_date}</td>
                    <td className="px-4 py-3">{b.customer_name}</td>
                    <td className="px-4 py-3">
                      {b.vehicle_id ? vehicleLabel(b.vehicle_id) : "—"}
                    </td>
                    <td className="px-4 py-3 font-medium text-green-700">
                      {Number(b.total_price).toLocaleString("fr-FR")} MAD
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-gray-900">
            {t("ag_export_expenses_title")} ({expenses.length})
          </h3>
          <Button
            onClick={exportExpenses}
            disabled={expenses.length === 0}
            className="text-white"
            style={{ backgroundColor: "#D97706" }}
          >
            {t("ag_export_button")}
          </Button>
        </div>
        {loading ? (
          <p className="text-sm text-gray-500">{t("ag_common_loading")}</p>
        ) : expenses.length === 0 ? (
          <p className="text-sm text-gray-500">{t("ag_export_expenses_empty")}</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-gray-200 text-gray-500">
                  <th className="px-4 py-2">{t("ag_common_date")}</th>
                  <th className="px-4 py-2">{t("ag_addbook_vehicle")}</th>
                  <th className="px-4 py-2">{t("ag_addveh_category")}</th>
                  <th className="px-4 py-2">{t("ag_narsa_amount")}</th>
                  <th className="px-4 py-2">{t("ag_common_description")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {expenses.map((e) => (
                  <tr key={e.id} className="text-gray-700">
                    <td className="px-4 py-3">{e.expense_date}</td>
                    <td className="px-4 py-3">{vehicleLabel(e.vehicle_id)}</td>
                    <td className="px-4 py-3">{e.category}</td>
                    <td className="px-4 py-3 font-medium text-red-700">
                      {Number(e.amount).toLocaleString("fr-FR")} MAD
                    </td>
                    <td className="px-4 py-3">{e.notes ?? "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
