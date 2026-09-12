'use client';

import { Search, Heart, MapPin, Calendar, Star, X } from 'lucide-react';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

interface Reservation {
  id: number;
  ville: string;
  voiture: string;
  agence: string;
  dates: string;
  prix: string;
  status: string;
}

interface SearchResult {
  id: number;
  ville: string;
  voiture: string;
  agence: string;
  prix: string;
}

export default function ClientDashboard() {
  const router = useRouter();
  const [showSearchModal, setShowSearchModal] = useState(false);
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [hasSearched, setHasSearched] = useState(false);

  const [searchForm, setSearchForm] = useState({
    ville: '',
    dateDepart: '',
    dateRetour: '',
  });

  const reservations: Reservation[] = [
    {
      id: 1,
      ville: 'Casablanca',
      voiture: 'BMW 320i',
      agence: 'Premium Cars',
      dates: '15/09/2026 → 20/09/2026',
      prix: '2500 DH',
      status: 'Confirmée',
    },
    {
      id: 2,
      ville: 'Tangier',
      voiture: 'Mercedes C200',
      agence: 'Luxury Rent',
      dates: '01/10/2026 → 05/10/2026',
      prix: '1800 DH',
      status: 'En attente',
    },
  ];

  const mockSearchData: SearchResult[] = [
    { id: 1, ville: 'Casablanca', voiture: 'BMW 320i', agence: 'Premium Cars', prix: '2500 DH' },
    { id: 2, ville: 'Casablanca', voiture: 'Mercedes C200', agence: 'Luxury Rent', prix: '3000 DH' },
    { id: 3, ville: 'Casablanca', voiture: 'Audi A4', agence: 'Elite Rental', prix: '2800 DH' },
    { id: 4, ville: 'Tangier', voiture: 'BMW X5', agence: 'Premium Cars', prix: '3500 DH' },
    { id: 5, ville: 'Rabat', voiture: 'Toyota Corolla', agence: 'Economy Cars', prix: '800 DH' },
  ];

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!searchForm.ville) {
      alert('Veuillez sélectionner une ville');
      return;
    }

    const results = mockSearchData.filter(
      car => car.ville.toLowerCase() === searchForm.ville.toLowerCase()
    );

    setSearchResults(results);
    setHasSearched(true);
  };

  const handleReserve = (carId: number) => {
    router.push(`/reservation?carId=${carId}`);
    setShowSearchModal(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 text-white">
      <nav className="border-b border-amber-500/10 py-6 px-6 bg-slate-950/80 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="text-2xl font-light text-amber-500">Twiza Mobility</div>
          <button
            onClick={() => router.push('/client/connexion')}
            className="flex items-center space-x-2 text-gray-400 hover:text-amber-500 transition"
          >
            <span>Déconnexion</span>
          </button>
        </div>
      </nav>

      <div className="py-12 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="bg-gradient-to-r from-amber-500 to-amber-400 rounded-2xl p-8 mb-12">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-light text-black mb-2">Bienvenue, Clean</h1>
                <p className="text-black/70">Explorateur • Member depuis 2026</p>
              </div>
              <button
                onClick={() => router.push('/client/mon-compte')}
                className="w-16 h-16 bg-white rounded-full flex items-center justify-center text-black hover:bg-gray-100 transition text-2xl"
              >
                👤
              </button>
            </div>
          </div>

          <div className="grid grid-cols-5 gap-4 mb-12">
            <button
              onClick={() => setShowSearchModal(true)}
              className="bg-gradient-to-br from-gray-900 to-gray-950 border border-amber-500/20 rounded-xl p-6 hover:border-amber-500/50 transition text-center hover:bg-gray-900/80"
            >
              <Search className="mx-auto mb-2 text-amber-500" size={24} />
              <div className="font-light">Nouvelle recherche</div>
              <div className="text-xs text-gray-500">Trouvez une voiture</div>
            </button>

            <button
              onClick={() => router.push('/client/favoris')}
              className="bg-gradient-to-br from-gray-900 to-gray-950 border border-amber-500/20 rounded-xl p-6 hover:border-amber-500/50 transition text-center hover:bg-gray-900/80"
            >
              <Heart className="mx-auto mb-2 text-amber-500" size={24} />
              <div className="font-light">Mes favoris</div>
              <div className="text-xs text-gray-500">2 favoris</div>
            </button>

            <button className="bg-gradient-to-br from-gray-900 to-gray-950 border border-amber-500/20 rounded-xl p-6 hover:border-amber-500/50 transition text-center hover:bg-gray-900/80">
              <MapPin className="mx-auto mb-2 text-amber-500" size={24} />
              <div className="font-light">Réservations</div>
              <div className="text-xs text-gray-500">2 active(s)</div>
            </button>

            <button
              onClick={() => router.push('/client/points')}
              className="bg-gradient-to-br from-gray-900 to-gray-950 border border-amber-500/20 rounded-xl p-6 hover:border-amber-500/50 transition text-center hover:bg-gray-900/80"
            >
              <Star className="mx-auto mb-2 text-amber-500" size={24} />
              <div className="font-light">Points</div>
              <div className="text-xs text-gray-500">2450 pts</div>
            </button>

            <button
              onClick={() => router.push('/client/mon-compte')}
              className="bg-gradient-to-br from-gray-900 to-gray-950 border border-amber-500/20 rounded-xl p-6 hover:border-amber-500/50 transition text-center hover:bg-gray-900/80"
            >
              <div className="mx-auto mb-2 text-amber-500 text-2xl">👤</div>
              <div className="font-light">Mon compte</div>
              <div className="text-xs text-gray-500">Gérer mon profil</div>
            </button>
          </div>

          <div>
            <h2 className="text-2xl font-light mb-6">Mes réservations actives</h2>
            <div className="space-y-4">
              {reservations.map((res) => (
                <div key={res.id} className="bg-gradient-to-br from-gray-900 to-gray-950 border border-amber-500/10 rounded-xl p-6 hover:border-amber-500/30 transition">
                  <div className="grid grid-cols-5 gap-4 items-center mb-4">
                    <div>
                      <div className="text-xs text-gray-500 mb-1">VILLE</div>
                      <div className="flex items-center space-x-2">
                        <MapPin size={16} className="text-amber-500" />
                        <span>{res.ville}</span>
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-gray-500 mb-1">VOITURE</div>
                      <span>{res.voiture}</span>
                    </div>
                    <div>
                      <div className="text-xs text-gray-500 mb-1">AGENCE</div>
                      <span>{res.agence}</span>
                    </div>
                    <div>
                      <div className="text-xs text-gray-500 mb-1">DATES</div>
                      <div className="flex items-center space-x-1">
                        <Calendar size={14} className="text-amber-500" />
                        <span>{res.dates}</span>
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-gray-500 mb-1">PRIX</div>
                      <span className="text-amber-500 font-semibold">{res.prix}</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className={`px-3 py-1 rounded-full text-xs font-light ${
                      res.status === 'Confirmée' 
                        ? 'bg-green-500/20 text-green-400' 
                        : 'bg-amber-500/20 text-amber-400'
                    }`}>
                      {res.status}
                    </span>
                    <div className="flex space-x-3">
                      <button onClick={() => router.push(`/reservation?carId=${res.id}`)} className="text-amber-500 hover:text-amber-400 text-sm font-light">Voir détails</button>
                      <button onClick={() => { if(confirm('Êtes-vous sûr?')) router.push('/client/tableau-de-bord'); }} className="text-gray-400 hover:text-red-400 text-sm font-light">Annuler</button>
                      <button onClick={() => router.push(`/avis/${res.id}`)} className="text-amber-500 hover:text-amber-400 text-sm font-light">Laisser un avis</button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* MODALE RECHERCHE */}
      {showSearchModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-gradient-to-b from-slate-900 to-slate-950 border border-amber-500/20 rounded-2xl max-w-3xl w-full max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-amber-500/10 sticky top-0 bg-gradient-to-b from-slate-900 to-slate-950">
              <h2 className="text-2xl font-light text-amber-500">Nouvelle Recherche</h2>
              <button
                onClick={() => {
                  setShowSearchModal(false);
                  setSearchResults([]);
                  setHasSearched(false);
                  setSearchForm({ ville: '', dateDepart: '', dateRetour: '' });
                }}
                className="text-gray-400 hover:text-white transition"
              >
                <X size={24} />
              </button>
            </div>

            <div className="p-6">
              <form onSubmit={handleSearch} className="space-y-4 mb-8">
                <div>
                  <label className="block text-sm text-amber-500 mb-2 font-light">VILLE</label>
                  <select
                    value={searchForm.ville}
                    onChange={(e) => setSearchForm({ ...searchForm, ville: e.target.value })}
                    className="w-full bg-gray-800/50 border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-amber-500 transition"
                    required
                  >
                    <option value="">Sélectionner une ville</option>
                    <option value="Casablanca">Casablanca</option>
                    <option value="Tangier">Tangier</option>
                    <option value="Rabat">Rabat</option>
                    <option value="Marrakech">Marrakech</option>
                    <option value="Agadir">Agadir</option>
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm text-amber-500 mb-2 font-light">DATE DÉPART</label>
                    <input
                      type="datetime-local"
                      value={searchForm.dateDepart}
                      onChange={(e) => setSearchForm({ ...searchForm, dateDepart: e.target.value })}
                      className="w-full bg-gray-800/50 border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-amber-500 transition"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-amber-500 mb-2 font-light">DATE RETOUR</label>
                    <input
                      type="datetime-local"
                      value={searchForm.dateRetour}
                      onChange={(e) => setSearchForm({ ...searchForm, dateRetour: e.target.value })}
                      className="w-full bg-gray-800/50 border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-amber-500 transition"
                      required
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-black font-semibold py-3 rounded-lg transition mt-6"
                >
                  Rechercher
                </button>
              </form>

              {hasSearched && (
                <div>
                  <h3 className="text-lg font-light mb-4 text-amber-500">
                    {searchResults.length > 0 ? `${searchResults.length} voiture(s) trouvée(s)` : 'Aucun résultat'}
                  </h3>

                  <div className="space-y-3">
                    {searchResults.map((car) => (
                      <div key={car.id} className="bg-gray-800/30 border border-amber-500/10 rounded-lg p-4 hover:border-amber-500/30 transition">
                        <div className="flex items-center justify-between">
                          <div className="flex-1">
                            <div className="font-semibold text-amber-500 mb-1">{car.voiture}</div>
                            <div className="text-sm text-gray-400">
                              {car.agence} • {car.ville}
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="text-amber-500 font-semibold mb-2">{car.prix}</div>
                            <button
                              onClick={() => handleReserve(car.id)}
                              className="bg-amber-600 hover:bg-amber-500 text-black px-4 py-2 rounded text-sm font-semibold transition"
                            >
                              Réserver
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}