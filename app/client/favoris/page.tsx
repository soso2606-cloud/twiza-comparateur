'use client';

import { ArrowLeft, MapPin, Trash2, Heart } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabaseClient';

interface Favorite {
  favorite_id: string;
  vehicle_id: string;
  brand: string;
  model: string;
  price_per_day: number;
  photos: string[];
  agency_name: string;
  agency_city: string;
}

export default function FavorisPage() {
  const router = useRouter();
  const [favorites, setFavorites] = useState<Favorite[]>([]);
  const [loading, setLoading] = useState(true);

  const loadFavorites = useCallback(async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      router.push('/client/connexion');
      return;
    }
    const { data } = await supabase.rpc('my_favorites');
    setFavorites((data as Favorite[]) ?? []);
    setLoading(false);
  }, [router]);

  useEffect(() => {
    loadFavorites();
  }, [loadFavorites]);

  async function removeFavorite(favoriteId: string) {
    await supabase.from('favorites').delete().eq('id', favoriteId);
    loadFavorites();
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 text-white flex items-center justify-center">
        <p className="text-gray-400">Chargement...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 text-white">
      <nav className="border-b border-amber-500/10 py-6 px-6 bg-slate-950/80 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <button
            onClick={() => router.push('/client/tableau-de-bord')}
            className="flex items-center space-x-2 text-amber-500 hover:text-amber-400 transition"
          >
            <ArrowLeft size={20} />
            <span className="font-light">Retour</span>
          </button>
          <h1 className="text-2xl font-light text-amber-500">Mes favoris</h1>
          <div className="w-20"></div>
        </div>
      </nav>

      <div className="py-12 px-6">
        <div className="max-w-5xl mx-auto">
          {favorites.length === 0 ? (
            <div className="bg-gradient-to-br from-gray-900 to-gray-950 border border-amber-500/10 rounded-xl p-12 text-center">
              <Heart size={40} className="mx-auto mb-4 text-gray-600" />
              <p className="text-gray-400 mb-4">Vous n'avez pas encore de favoris</p>
              <button
                onClick={() => router.push('/recherche')}
                className="bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-black font-semibold px-6 py-3 rounded-lg transition"
              >
                Comparer les offres
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {favorites.map((f) => (
                <div
                  key={f.favorite_id}
                  className="bg-gradient-to-br from-gray-900 to-gray-950 border border-amber-500/10 rounded-xl overflow-hidden"
                >
                  <div className="relative h-40 bg-gray-800">
                    {f.photos?.[0] ? (
                      <img
                        src={f.photos[0]}
                        alt={`${f.brand} ${f.model}`}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-gray-600">
                        Pas de photo
                      </div>
                    )}
                    <button
                      onClick={() => removeFavorite(f.favorite_id)}
                      className="absolute top-3 right-3 bg-black/50 hover:bg-black text-white p-2 rounded-full transition"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                  <div className="p-5">
                    <h3 className="text-lg font-semibold text-white">
                      {f.brand} {f.model}
                    </h3>
                    <div className="flex items-center gap-1 text-sm text-gray-400 mt-1">
                      <MapPin size={14} className="text-amber-500" />
                      {f.agency_name} &middot; {f.agency_city}
                    </div>
                    <div className="flex items-center justify-between mt-4">
                      <span className="text-amber-500 font-semibold">
                        {f.price_per_day} DH/jour
                      </span>
                      <button
                        onClick={() => router.push(`/reservation?vehicle=${f.vehicle_id}`)}
                        className="bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-black font-semibold px-4 py-2 rounded-lg text-sm transition"
                      >
                        R&eacute;server
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
