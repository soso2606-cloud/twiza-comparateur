'use client';

import { ArrowLeft, MapPin, DollarSign, Trash2, Heart } from 'lucide-react';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

interface Voiture {
  id: number;
  ville: string;
  voiture: string;
  agence: string;
  prix: string;
}

export default function FavorisPage() {
  const router = useRouter();
  const [favoris, setFavoris] = useState<Voiture[]>([
    { id: 1, ville: 'Casablanca', voiture: 'BMW 320i', agence: 'Premium Cars', prix: '2500 DH' },
    { id: 2, ville: 'Tangier', voiture: 'Mercedes C200', agence: 'Luxury Rent', prix: '3000 DH' },
  ]);

  const handleRemoveFavori = (id: number) => {
    setFavoris(favoris.filter(car => car.id !== id));
  };

  const handleReserve = (carId: number) => {
    router.push(`/reservation?carId=${carId}`);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 text-white">
      <nav className="border-b border-amber-500/10 py-6 px-6 bg-slate-950/80 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <button
            onClick={() => router.push('/client/tableau-de-bord')}
            className="flex items-center space-x-2 text-amber-500 hover:text-amber-400 transition"
          >
            <ArrowLeft size={20} />
            <span className="font-light">Retour Dashboard</span>
          </button>
          <h1 className="text-2xl font-light text-amber-500">Mes Favoris</h1>
          <div></div>
        </div>
      </nav>

      <div className="py-12 px-6">
        <div className="max-w-6xl mx-auto">
          {favoris.length === 0 ? (
            <div className="text-center py-20">
              <Heart size={48} className="mx-auto text-amber-500 mb-4 opacity-50" />
              <p className="text-gray-400 text-lg">Aucun favori pour le moment</p>
              <button
                onClick={() => router.push('/client/tableau-de-bord')}
                className="mt-6 text-amber-500 hover:text-amber-400"
              >
                Retour au dashboard
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {favoris.map((car) => (
                <div
                  key={car.id}
                  className="bg-gradient-to-br from-gray-900 to-gray-950 border border-amber-500/20 rounded-xl overflow-hidden hover:border-amber-500/50 transition group"
                >
                  <div className="bg-gradient-to-r from-amber-600/10 to-amber-500/10 p-4 border-b border-amber-500/10">
                    <h3 className="text-xl font-semibold text-amber-500">{car.voiture}</h3>
                  </div>

                  <div className="p-6 space-y-4">
                    <div className="flex items-center space-x-2">
                      <MapPin size={16} className="text-amber-500" />
                      <span>{car.ville}</span>
                    </div>

                    <div className="flex items-center space-x-2">
                      <span className="text-sm text-gray-400">{car.agence}</span>
                    </div>

                    <div className="flex items-center space-x-2">
                      <DollarSign size={16} className="text-amber-500" />
                      <span className="text-lg font-semibold text-amber-500">{car.prix}</span>
                    </div>

                    <div className="flex space-x-2 pt-4 border-t border-gray-700">
                      <button
                        onClick={() => handleReserve(car.id)}
                        className="flex-1 bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-black font-semibold py-2 rounded-lg transition"
                      >
                        Réserver
                      </button>
                      <button
                        onClick={() => handleRemoveFavori(car.id)}
                        className="px-4 bg-gray-800 hover:bg-red-900/30 border border-gray-700 hover:border-red-500/50 rounded-lg transition text-gray-400 hover:text-red-400"
                      >
                        <Trash2 size={16} />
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