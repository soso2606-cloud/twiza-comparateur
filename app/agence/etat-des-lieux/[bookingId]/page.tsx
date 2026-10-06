"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

type Booking = {
  id: string;
  agency_id: string;
  customer_name: string;
  vehicle_id: string | null;
  start_date: string;
  end_date: string;
  confirmation_code: string | null;
  no_show_status: "declared" | "approved" | "rejected" | null;
};

type Vehicle = {
  id: string;
  brand: string;
  model: string;
  plate: string;
};

type Photo = { label: string; url: string };

type Handover = {
  id?: string;
  booking_id: string;
  type: "depart" | "retour";
  photos: Photo[];
  signature_agency: string | null;
  signature_client: string | null;
  completed: boolean;
};

const PHOTO_SLOTS = [
  "Face avant",
  "Face arrière",
  "Côté gauche",
  "Côté droit",
  "Tableau de bord / compteur",
  "Niveau de carburant",
  "Intérieur (sièges)",
  "Coffre",
];

function emptyHandover(bookingId: string, type: "depart" | "retour"): Handover {
  return {
    booking_id: bookingId,
    type,
    photos: [],
    signature_agency: null,
    signature_client: null,
    completed: false,
  };
}

export default function EtatDesLieuxPage() {
  const params = useParams();
  const router = useRouter();
  const bookingId = params.bookingId as string;

  const [loading, setLoading] = useState(true);
  const [booking, setBooking] = useState<Booking | null>(null);
  const [vehicle, setVehicle] = useState<Vehicle | null>(null);
  const [tab, setTab] = useState<"depart" | "retour">("depart");

  const loadBooking = useCallback(async () => {
    const { data: bookingData } = await supabase
      .from("bookings")
      .select()
      .eq("id", bookingId)
      .maybeSingle();
    if (bookingData) {
      setBooking(bookingData as Booking);
    }
  }, [bookingId]);

  useEffect(() => {
    (async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        router.push("/agence/connexion");
        return;
      }
      const { data: bookingData } = await supabase
        .from("bookings")
        .select()
        .eq("id", bookingId)
        .maybeSingle();
      if (!bookingData) {
        setLoading(false);
        return;
      }
      setBooking(bookingData as Booking);
      if (bookingData.vehicle_id) {
        const { data: vehicleData } = await supabase
          .from("vehicles")
          .select()
          .eq("id", bookingData.vehicle_id)
          .maybeSingle();
        setVehicle(vehicleData as Vehicle | null);
      }
      setLoading(false);
    })();
  }, [bookingId, router]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <p className="text-gray-500">Chargement…</p>
      </div>
    );
  }

  if (!booking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <p className="text-sm font-medium" style={{ color: "#B8442B" }}>
          Réservation introuvable.
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="px-4 py-5 sm:px-6 lg:px-8" style={{ backgroundColor: "#0C2340" }}>
        <div className="mx-auto max-w-4xl">
          <h1 className="text-xl font-bold text-white">État des lieux</h1>
          <p className="text-sm text-white/60">
            {booking.customer_name}
            {vehicle ? ` — ${vehicle.brand} ${vehicle.model} (${vehicle.plate})` : ""}
          </p>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
        <NoShowBlock
          bookingId={bookingId}
          noShowStatus={booking.no_show_status}
          onChanged={loadBooking}
        />

        <Tabs value={tab} onValueChange={(v) => setTab(v as "depart" | "retour")}>
          <TabsList>
            <TabsTrigger value="depart">Départ</TabsTrigger>
            <TabsTrigger value="retour">Retour</TabsTrigger>
          </TabsList>
          <TabsContent value="depart" className="mt-6">
            <HandoverForm bookingId={bookingId} type="depart" confirmationCode={booking.confirmation_code} />
          </TabsContent>
          <TabsContent value="retour" className="mt-6">
            <HandoverForm bookingId={bookingId} type="retour" confirmationCode={booking.confirmation_code} />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}

function NoShowBlock({
  bookingId,
  noShowStatus,
  onChanged,
}: {
  bookingId: string;
  noShowStatus: "declared" | "approved" | "rejected" | null;
  onChanged: () => void;
}) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function declareNoShow() {
    const confirmed = window.confirm(
      "Confirmez-vous que le client ne s'est pas présenté, 3h ou plus après l'heure de remise prévue, sans vous avoir contacté ? Cette déclaration sera vérifiée par Twiza avant toute compensation."
    );
    if (!confirmed) return;
    setSaving(true);
    setError("");
    const { error } = await supabase.rpc("agence_declare_no_show", { p_booking_id: bookingId });
    setSaving(false);
    if (error) {
      setError(error.message);
      return;
    }
    onChanged();
  }

  if (noShowStatus === "declared") {
    return (
      <div className="mb-6 rounded-xl border border-amber-200 bg-amber-50 p-4">
        <p className="text-sm font-medium text-amber-800">
          Déclaration envoyée — en attente de vérification par Twiza.
        </p>
      </div>
    );
  }

  if (noShowStatus === "approved") {
    return (
      <div className="mb-6 rounded-xl border border-green-200 bg-green-50 p-4">
        <p className="text-sm font-medium text-green-800">
          No-show validé — 7 jours d&apos;abonnement offerts ont été crédités sur votre compte.
        </p>
      </div>
    );
  }

  return (
    <div className="mb-6 rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
      <p className="mb-2 text-sm font-medium text-gray-900">Le client ne s&apos;est pas présenté ?</p>
      <p className="mb-3 text-xs text-gray-500">
        Si le client ne s&apos;est pas présenté 3h ou plus après l&apos;heure de remise prévue, sans
        vous avoir contacté ni annulé, vous pouvez le déclarer ici. Après vérification par Twiza,
        vous recevez 7 jours d&apos;abonnement offerts en compensation.
        {noShowStatus === "rejected" && (
          <span className="mt-1 block text-red-600">
            Votre précédente déclaration a été rejetée. Vous pouvez en soumettre une nouvelle si la
            situation se reproduit.
          </span>
        )}
      </p>
      {error && (
        <p className="mb-2 text-sm font-medium" style={{ color: "#B8442B" }}>
          {error}
        </p>
      )}
      <button
        type="button"
        onClick={declareNoShow}
        disabled={saving}
        className="rounded-lg border border-gray-300 px-3 py-2 text-xs font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
      >
        {saving ? "Envoi…" : "Déclarer un client non présenté"}
      </button>
    </div>
  );
}

function HandoverForm({
  bookingId,
  type,
  confirmationCode,
}: {
  bookingId: string;
  type: "depart" | "retour";
  confirmationCode: string | null;
}) {
  const [handover, setHandover] = useState<Handover>(emptyHandover(bookingId, type));
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [confirmationCodeInput, setConfirmationCodeInput] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    const { data } = await supabase
      .from("handovers")
      .select()
      .eq("booking_id", bookingId)
      .eq("type", type)
      .maybeSingle();
    if (data) {
      setHandover(data as unknown as Handover);
    } else {
      setHandover(emptyHandover(bookingId, type));
    }
    setLoading(false);
  }, [bookingId, type]);

  useEffect(() => {
    load();
  }, [load]);

  async function persist(next: Handover) {
    setSaving(true);
    setError("");
    const { data, error } = await supabase
      .from("handovers")
      .upsert(
        {
          id: next.id,
          booking_id: next.booking_id,
          type: next.type,
          photos: next.photos,
          signature_agency: next.signature_agency,
          signature_client: next.signature_client,
          completed: next.completed,
          completed_at: next.completed ? new Date().toISOString() : null,
        },
        { onConflict: "booking_id,type" }
      )
      .select()
      .single();
    setSaving(false);
    if (error) {
      setError(error.message);
      return;
    }
    setHandover(data as unknown as Handover);
  }

  async function handlePhotoUpload(slotIndex: number, file: File) {
    setError("");
    const path = `${bookingId}/${type}/${slotIndex}-${Date.now()}.jpg`;
    const { error: uploadError } = await supabase.storage
      .from("handover-photos")
      .upload(path, file, { upsert: true });
    if (uploadError) {
      setError(uploadError.message);
      return;
    }
    const { data: publicUrlData } = supabase.storage
      .from("handover-photos")
      .getPublicUrl(path);

    const nextPhotos = [...handover.photos];
    nextPhotos[slotIndex] = { label: PHOTO_SLOTS[slotIndex], url: publicUrlData.publicUrl };
    const next = { ...handover, photos: nextPhotos };
    setHandover(next);
    await persist(next);
  }

  function handleSignature(who: "signature_agency" | "signature_client", dataUrl: string) {
    const next = { ...handover, [who]: dataUrl };
    setHandover(next);
    persist(next);
  }

  const photoCount = handover.photos.filter(Boolean).length;
  const hasBothSignatures = !!handover.signature_agency && !!handover.signature_client;
  // Au depart (Attribution), le code saisi par l'agence doit correspondre
  // exactement au code de confirmation du client (6 caracteres
  // alphanumeriques, voir generateConfirmationCode cote reservation). Ce
  // controle garantit que le client reel, avec son email de confirmation,
  // est bien present a la remise du vehicule.
  const codeOk =
    type === "retour" ||
    (!!confirmationCode &&
      confirmationCodeInput.trim().toUpperCase() === confirmationCode.toUpperCase());
  const canComplete = photoCount === 8 && hasBothSignatures && codeOk && !handover.completed;

  async function markComplete() {
    if (!canComplete) return;
    if (type === "depart" && !codeOk) {
      setError("Le code de confirmation ne correspond pas.");
      return;
    }
    await persist({ ...handover, completed: true });
  }

  if (loading) {
    return <p className="text-gray-500">Chargement…</p>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
        <div>
          <p className="text-sm font-medium text-gray-900">
            {photoCount}/8 photos · {hasBothSignatures ? "2/2" : `${(handover.signature_agency ? 1 : 0) + (handover.signature_client ? 1 : 0)}/2`} signatures
          </p>
          <p className="text-xs text-gray-500">
            Les 8 photos et les 2 signatures sont obligatoires avant validation.
          </p>
        </div>
        {handover.completed ? (
          <Badge className="bg-green-100 text-green-700">Complet</Badge>
        ) : (
          <Badge className="bg-amber-100 text-amber-700">Incomplet</Badge>
        )}
      </div>

      <div>
        <h3 className="mb-3 text-sm font-bold uppercase tracking-wide text-gray-500">
          Photos ({photoCount}/8)
        </h3>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {PHOTO_SLOTS.map((label, i) => (
            <PhotoSlot
              key={label}
              label={label}
              url={handover.photos[i]?.url}
              disabled={handover.completed}
              onUpload={(file) => handlePhotoUpload(i, file)}
            />
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        <SignaturePad
          title="Signature de l'agence"
          value={handover.signature_agency}
          disabled={handover.completed}
          onSave={(dataUrl) => handleSignature("signature_agency", dataUrl)}
        />
        <SignaturePad
          title="Signature du client"
          value={handover.signature_client}
          disabled={handover.completed}
          onSave={(dataUrl) => handleSignature("signature_client", dataUrl)}
        />
      </div>

      {type === "depart" && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
          <p className="mb-2 text-sm font-medium text-gray-900">
            Code de confirmation du client
          </p>
          <p className="mb-3 text-xs text-gray-600">
            Demandez au client le code à 6 caractères reçu par email lors de sa réservation.
            Ce code confirme que vous remettez bien le véhicule au client qui a réservé.
          </p>
          {handover.completed ? (
            <p className="text-sm font-medium text-green-700">
              Code vérifié ✓
            </p>
          ) : (
            <input
              type="text"
              maxLength={6}
              value={confirmationCodeInput}
              onChange={(e) =>
                setConfirmationCodeInput(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ""))
              }
              disabled={handover.completed}
              placeholder="A3B7K9"
              className="w-full max-w-[160px] rounded-lg border border-gray-300 px-3 py-2 text-center font-mono text-lg tracking-widest uppercase focus:outline-none focus:border-amber-500"
            />
          )}
        </div>
      )}

      {error && (
        <p className="text-sm font-medium" style={{ color: "#B8442B" }}>
          {error}
        </p>
      )}

      <Button
        onClick={markComplete}
        disabled={!canComplete || saving}
        className="w-full text-white disabled:opacity-40"
        style={{ backgroundColor: "#B67B57" }}
      >
        {handover.completed
          ? "État des lieux validé"
          : canComplete
          ? "Valider l'état des lieux"
          : `Encore ${8 - photoCount} photo(s), ${hasBothSignatures ? 0 : 2 - ((handover.signature_agency ? 1 : 0) + (handover.signature_client ? 1 : 0))} signature(s)${type === "depart" && !codeOk ? ", code client" : ""} requis`}
      </Button>
    </div>
  );
}

function PhotoSlot({
  label,
  url,
  disabled,
  onUpload,
}: {
  label: string;
  url?: string;
  disabled: boolean;
  onUpload: (file: File) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <div>
      <button
        type="button"
        disabled={disabled}
        onClick={() => inputRef.current?.click()}
        className="flex aspect-square w-full flex-col items-center justify-center overflow-hidden rounded-lg border-2 border-dashed border-gray-300 bg-gray-50 disabled:opacity-60"
      >
        {url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={url} alt={label} className="h-full w-full object-cover" />
        ) : (
          <span className="px-2 text-center text-xs text-gray-400">+ Ajouter</span>
        )}
      </button>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) onUpload(file);
          e.target.value = "";
        }}
      />
      <p className="mt-1 text-center text-xs text-gray-500">{label}</p>
    </div>
  );
}

function SignaturePad({
  title,
  value,
  disabled,
  onSave,
}: {
  title: string;
  value: string | null;
  disabled: boolean;
  onSave: (dataUrl: string) => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);
  const [hasDrawn, setHasDrawn] = useState(false);

  function getCtx() {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    return canvas.getContext("2d");
  }

  function pointerPos(e: React.PointerEvent<HTMLCanvasElement>) {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  }

  function start(e: React.PointerEvent<HTMLCanvasElement>) {
    if (disabled) return;
    drawing.current = true;
    const ctx = getCtx();
    const { x, y } = pointerPos(e);
    ctx?.beginPath();
    ctx?.moveTo(x, y);
  }

  function move(e: React.PointerEvent<HTMLCanvasElement>) {
    if (!drawing.current || disabled) return;
    const ctx = getCtx();
    const { x, y } = pointerPos(e);
    if (ctx) {
      ctx.lineWidth = 2;
      ctx.lineCap = "round";
      ctx.strokeStyle = "#0C2340";
      ctx.lineTo(x, y);
      ctx.stroke();
    }
    setHasDrawn(true);
  }

  function end() {
    drawing.current = false;
  }

  function clear() {
    const canvas = canvasRef.current;
    const ctx = getCtx();
    if (canvas && ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
    setHasDrawn(false);
  }

  function save() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    onSave(canvas.toDataURL("image/png"));
  }

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
      <p className="mb-2 text-sm font-medium text-gray-900">{title}</p>
      {value ? (
        <div className="space-y-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={value} alt={title} className="h-32 w-full rounded border border-gray-200 bg-white object-contain" />
          {!disabled && (
            <button
              onClick={() => onSave("")}
              className="text-xs font-medium text-gray-500 hover:underline"
            >
              Refaire la signature
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-2">
          <canvas
            ref={canvasRef}
            width={300}
            height={128}
            className="h-32 w-full touch-none rounded border border-gray-300 bg-white"
            onPointerDown={start}
            onPointerMove={move}
            onPointerUp={end}
            onPointerLeave={end}
          />
          <div className="flex gap-2">
            <button
              type="button"
              onClick={clear}
              className="text-xs font-medium text-gray-500 hover:underline"
            >
              Effacer
            </button>
            <button
              type="button"
              disabled={!hasDrawn || disabled}
              onClick={save}
              className="text-xs font-medium hover:underline disabled:opacity-40"
              style={{ color: "#B67B57" }}
            >
              Valider la signature
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
