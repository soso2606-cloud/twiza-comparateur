import { supabase } from "@/lib/supabaseClient";
import type { Vehicle } from "@/lib/vehicles";

const PLACEHOLDER_IMAGE =
  "https://images.pexels.com/photos/12310882/pexels-photo-12310882.jpeg?auto=compress&cs=tinysrgb&h=650&w=940";

// Fetches every available vehicle from agencies currently visible on the
// public comparator, and maps it to the existing `Vehicle` shape used by
// the UI so the rest of the page doesn't need to change.
export async function fetchPublicVehicles(): Promise<
  (Vehicle & { city: string })[]
> {
  const { data, error } = await supabase
    .from("vehicles")
    .select("id, model, brand, category, price_per_day, photos, agencies(name, city)")
    .eq("status", "available");

  if (error || !data) {
    return [];
  }

  return data.map((v: any) => ({
    id: v.id,
    model: `${v.brand} ${v.model}`,
    category: v.category,
    agency: v.agencies?.name ?? "Agence Twiza",
    city: v.agencies?.city ?? "",
    rating: 4.5,
    pricePerDay: Number(v.price_per_day),
    image: v.photos && v.photos.length > 0 ? v.photos[0] : PLACEHOLDER_IMAGE,
  }));
}
