"use client";

import { useEffect, useState, useCallback } from "react";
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

type Agency = {
  id: string;
  owner_id: string;
  name: string;
  city: string;
  phone: string | null;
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
};

type Booking = {
  id: string;
  agency_id: string;
  customer_name: string;
  customer_phone: string | null;
  start_date: string;
  end_date: string;
  total_price: number;
  status: string;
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
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [agency, setAgency] = useState<Agency | null>(null);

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
      setLoading(false);
    })();
  }, [router]);

  if (loading) {
    return (
      <div
        className="flex min-h-screen items-center justify-center"
        style={{ backgroundColor: "#0C2340" }}
      >
        <p className="text-white/70">Chargement…</p>
      </div>
    );
  }

  if (!agency) {
    return <OnboardingForm onCreated={(a) => setAgency(a)} />;
  }

  return <Dashboard agency={agency} onLogout={async () => {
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
      style={{ backgroundColor: "#0C2340" }}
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
            style={{ backgroundColor: "#B67B57" }}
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
  onLogout,
}: {
  agency: Agency;
  onLogout: () => void;
}) {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [tab, setTab] = useState("flotte");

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
    setBookings((data as Booking[]) ?? []);
  }, [agency.id]);

  useEffect(() => {
    loadVehicles();
    loadBookings();
  }, [loadVehicles, loadBookings]);

  const availableCount = vehicles.filter((v) => v.status === "available").length;
  const pendingBookings = bookings.filter((b) => b.status === "pending");
  const confirmedRevenue = bookings
    .filter((b) => b.status === "confirmed")
    .reduce((sum, b) => sum + Number(b.total_price), 0);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header
        className="px-4 py-5 sm:px-6 lg:px-8"
        style={{ backgroundColor: "#0C2340" }}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-white">{agency.name}</h1>
            <p className="text-sm text-white/60">{agency.city}</p>
          </div>
          <Button
            variant="outline"
            onClick={onLogout}
            className="border-white/30 text-white hover:bg-white/10 hover:text-white"
          >
            Déconnexion
          </Button>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Stats */}
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <StatCard label="Véhicules" value={vehicles.length.toString()} />
          <StatCard label="Disponibles" value={availableCount.toString()} />
          <StatCard
            label="Réservations en attente"
            value={pendingBookings.length.toString()}
          />
          <StatCard
            label="Revenus confirmés"
            value={`${confirmedRevenue.toLocaleString("fr-FR")} MAD`}
          />
        </div>

        {/* Tabs */}
        <Tabs value={tab} onValueChange={setTab} className="mt-8">
          <TabsList>
            <TabsTrigger value="flotte">Ma flotte</TabsTrigger>
            <TabsTrigger value="reservations">Réservations</TabsTrigger>
          </TabsList>

          <TabsContent value="flotte" className="mt-6">
            <FleetTab
              agencyId={agency.id}
              vehicles={vehicles}
              onChanged={loadVehicles}
            />
          </TabsContent>

          <TabsContent value="reservations" className="mt-6">
            <BookingsTab bookings={bookings} />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
      <p className="text-sm text-gray-500">{label}</p>
      <p className="mt-1 text-2xl font-bold text-gray-900">{value}</p>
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
        <p className="text-gray-500">Aucun véhicule pour le moment.</p>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {vehicles.map((v) => (
            <div
              key={v.id}
              className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
            >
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
                    {v.status === "available" ? "Disponible" : "Indisponible"}
                  </Badge>
                </button>
              </div>
              <div className="mt-4 space-y-1 text-sm text-gray-600">
                <p>
                  {v.category} · {v.transmission} · {v.fuel} · {v.seats} places
                </p>
                <p>Immatriculation : {v.plate}</p>
              </div>
              <div className="mt-4 flex items-center justify-between">
                <div>
                  <span className="text-xl font-bold text-gray-900">
                    {Number(v.price_per_day).toLocaleString("fr-FR")}
                  </span>
                  <span className="text-sm text-gray-500"> MAD/jour</span>
                </div>
                <button
                  onClick={() => deleteVehicle(v.id)}
                  className="text-sm font-medium text-red-600 hover:text-red-700"
                >
                  Supprimer
                </button>
              </div>
              <p className="mt-2 text-xs text-gray-400">
                Caution : {Number(v.deposit).toLocaleString("fr-FR")} MAD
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
      setError("Veuillez remplir tous les champs.");
      return;
    }
    setSubmitting(true);
    const { error } = await supabase.from("vehicles").insert({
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
    });
    setSubmitting(false);
    if (error) {
      setError(error.message);
      return;
    }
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
    setOpen(false);
    onAdded();
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          className="text-white"
          style={{ backgroundColor: "#B67B57" }}
        >
          + Ajouter un véhicule
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Ajouter un véhicule</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="v-brand">Marque</Label>
              <Input
                id="v-brand"
                value={form.brand}
                onChange={(e) => update("brand", e.target.value)}
                placeholder="Renault"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="v-model">Modèle</Label>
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
              <Label htmlFor="v-year">Année</Label>
              <Input
                id="v-year"
                type="number"
                value={form.year}
                onChange={(e) => update("year", e.target.value)}
                placeholder="2023"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="v-plate">Immatriculation</Label>
              <Input
                id="v-plate"
                value={form.plate}
                onChange={(e) => update("plate", e.target.value)}
                placeholder="12345-A-6"
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Catégorie</Label>
            <Select
              value={form.category}
              onValueChange={(v) => update("category", v)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Choisir" />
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
              <Label>Boîte</Label>
              <Select
                value={form.transmission}
                onValueChange={(v) => update("transmission", v)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Choisir" />
                </SelectTrigger>
                <SelectContent>
                  {TRANSMISSIONS.map((t) => (
                    <SelectItem key={t} value={t}>
                      {t}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Carburant</Label>
              <Select
                value={form.fuel}
                onValueChange={(v) => update("fuel", v)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Choisir" />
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
              <Label htmlFor="v-seats">Places</Label>
              <Input
                id="v-seats"
                type="number"
                value={form.seats}
                onChange={(e) => update("seats", e.target.value)}
                placeholder="5"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="v-price">Prix/jour (MAD)</Label>
              <Input
                id="v-price"
                type="number"
                value={form.price_per_day}
                onChange={(e) => update("price_per_day", e.target.value)}
                placeholder="300"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="v-deposit">Caution (MAD)</Label>
              <Input
                id="v-deposit"
                type="number"
                value={form.deposit}
                onChange={(e) => update("deposit", e.target.value)}
                placeholder="2000"
              />
            </div>
          </div>
          {error && (
            <p className="text-sm font-medium" style={{ color: "#B8442B" }}>
              {error}
            </p>
          )}
          <Button
            type="submit"
            className="w-full text-white"
            style={{ backgroundColor: "#B67B57" }}
            disabled={submitting}
          >
            {submitting ? "Ajout…" : "Ajouter le véhicule"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function BookingsTab({ bookings }: { bookings: Booking[] }) {
  const statusLabel: Record<string, string> = {
    pending: "En attente",
    confirmed: "Confirmée",
    cancelled: "Annulée",
  };
  const statusColor: Record<string, string> = {
    pending: "bg-amber-100 text-amber-700",
    confirmed: "bg-green-100 text-green-700",
    cancelled: "bg-red-100 text-red-700",
  };

  if (bookings.length === 0) {
    return <p className="text-gray-500">Aucune réservation pour le moment.</p>;
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white shadow-sm">
      <table className="w-full text-sm">
        <thead className="border-b border-gray-200 bg-gray-50 text-left text-gray-500">
          <tr>
            <th className="px-4 py-3 font-medium">Client</th>
            <th className="px-4 py-3 font-medium">Téléphone</th>
            <th className="px-4 py-3 font-medium">Du</th>
            <th className="px-4 py-3 font-medium">Au</th>
            <th className="px-4 py-3 font-medium">Prix total</th>
            <th className="px-4 py-3 font-medium">Statut</th>
            <th className="px-4 py-3 font-medium">Contrat</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {bookings.map((b) => (
            <tr key={b.id} className="text-gray-700">
              <td className="px-4 py-3 font-medium">{b.customer_name}</td>
              <td className="px-4 py-3">{b.customer_phone ?? "—"}</td>
              <td className="px-4 py-3">{b.start_date}</td>
              <td className="px-4 py-3">{b.end_date}</td>
              <td className="px-4 py-3 font-semibold">
                {Number(b.total_price).toLocaleString("fr-FR")} MAD
              </td>
              <td className="px-4 py-3">
                <Badge className={statusColor[b.status] ?? "bg-gray-100"}>
                  {statusLabel[b.status] ?? b.status}
                </Badge>
              </td>
              <td className="px-4 py-3">
                <Link
                  href={`/agence/contrat/${b.id}`}
                  target="_blank"
                  className="text-sm font-medium hover:underline"
                  style={{ color: "#B67B57" }}
                >
                  Contrat
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
