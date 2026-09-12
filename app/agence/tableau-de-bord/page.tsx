'use client';

import { BarChart3, Car, Users, Calendar, LogOut, TrendingUp } from 'lucide-react';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function AgencyDashboard() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState('reservations');

  const stats = [
    { label: 'Voitures actives', value: '12', icon: Car },
    { label: 'Réservations (mois)', value: '48', icon: Calendar },
    { label: 'Clients', value: '156', icon: Users },
    { label: 'Taux occupancy', value: '87%', icon: TrendingUp },
  ];

  const reservations = [
    { id: 1, client: 'Ahmed K.', voiture: 'BMW 320i', dates: '15-20/09', status: 'Confirmée', prix: '2500 DH' },
    { id: 2, client: 'Fatima M.', voiture: 'Mercedes C200', dates: '01-05/10', status: 'En attente', prix: '3000 DH' },
    { id: 3, client: 'Mohamed R.', voiture: 'Audi A4', dates: '18-22/09', status: 'Confirmée', prix: '2800 DH' },
  ];

  const vehicles = [
    { id: 1, marque: 'BMW', modele: '320i', plaque: 'RK-2626-02', statut: 'Disponible' },
    { id: 2, marque: 'Mercedes', modele: 'C200', plaque: 'RK-5834-02', statut: 'Loué' },
    { id: 3, marque: 'Audi', modele: 'A4', plaque: 'RK-4521-02', statut: 'Disponible' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 text-white">
      {/* NAVIGATION */}
      <nav className="border-b border-amber-500/10 py-6 px-6 bg-slate-950/80 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-light text-amber-500">Tableau de Bord Agence</h1>
            <p className="text-xs text-gray-400">Premium Cars Casablanca</p>
          </div>
          <button
            onClick={() => {
              if (confirm('Êtes-vous sûr?')) {
                router.push('/agence/connexion');
              }
            }}
            className="flex items-center space-x-2 text-gray-400 hover:text-red-400 transition"
          >
            <LogOut size={20} />
            <span>Déconnexion</span>
          </button>
        </div>
      </nav>

      <div className="py-12 px-6">
        <div className="max-w-7xl mx-auto">
          {/* STATS */}
          <div className="grid grid-cols-4 gap-4 mb-12">
            {stats.map((stat, idx) => {
              const Icon = stat.icon;
              return (
                <div
                  key={idx}
                  className="bg-gradient-to-br from-gray-900 to-gray-950 border border-amber-500/20 rounded-xl p-6"
                >
                  <div className="flex items-center justify-between mb-3">
                    <Icon className="text-amber-500" size={24} />
                  </div>
                  <p className="text-gray-400 text-sm mb-1">{stat.label}</p>
                  <p className="text-3xl font-light text-amber-500">{stat.value}</p>
                </div>
              );
            })}
          </div>

          {/* TABS */}
          <div className="flex space-x-4 mb-8 border-b border-amber-500/10">
            <button
              onClick={() => setActiveTab('reservations')}
              className={`px-6 py-3 font-light transition ${
                activeTab === 'reservations'
                  ? 'text-amber-500 border-b-2 border-amber-500'
                  : 'text-gray-400 hover:text-amber-500'
              }`}
            >
              Réservations
            </button>
            <button
              onClick={() => setActiveTab('vehicles')}
              className={`px-6 py-3 font-light transition ${
                activeTab === 'vehicles'
                  ? 'text-amber-500 border-b-2 border-amber-500'
                  : 'text-gray-400 hover:text-amber-500'
              }`}
            >
              Flotte
            </button>
            <button
              onClick={() => setActiveTab('settings')}
              className={`px-6 py-3 font-light transition ${
                activeTab === 'settings'
                  ? 'text-amber-500 border-b-2 border-amber-500'
                  : 'text-gray-400 hover:text-amber-500'
              }`}
            >
              Paramètres
            </button>
          </div>

          {/* RÉSERVATIONS */}
          {activeTab === 'reservations' && (
            <div className="space-y-4">
              <h2 className="text-xl font-light mb-6">Réservations en cours</h2>
              {reservations.map((res) => (
                <div
                  key={res.id}
                  className="bg-gradient-to-br from-gray-900 to-gray-950 border border-amber-500/10 rounded-xl p-6 hover:border-amber-500/30 transition"
                >
                  <div className="grid grid-cols-6 gap-4 items-center">
                    <div>
                      <p className="text-xs text-gray-500 mb-1">CLIENT</p>
                      <p className="font-light">{res.client}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 mb-1">VOITURE</p>
                      <p className="text-amber-500">{res.voiture}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 mb-1">DATES</p>
                      <p>{res.dates}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 mb-1">PRIX</p>
                      <p className="font-semibold text-amber-500">{res.prix}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 mb-1">STATUS</p>
                      <p
                        className={`text-xs px-3 py-1 rounded-full w-fit ${
                          res.status === 'Confirmée'
                            ? 'bg-green-500/20 text-green-400'
                            : 'bg-amber-500/20 text-amber-400'
                        }`}
                      >
                        {res.status}
                      </p>
                    </div>
                    <div className="text-right">
                      <button className="text-amber-500 hover:text-amber-400 text-sm">Détails</button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* FLOTTE */}
          {activeTab === 'vehicles' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-light">Ma flotte</h2>
                <button className="bg-amber-600 hover:bg-amber-500 text-black px-4 py-2 rounded-lg font-light transition">
                  + Ajouter voiture
                </button>
              </div>
              {vehicles.map((vehicle) => (
                <div
                  key={vehicle.id}
                  className="bg-gradient-to-br from-gray-900 to-gray-950 border border-amber-500/10 rounded-xl p-6 hover:border-amber-500/30 transition"
                >
                  <div className="grid grid-cols-5 gap-4 items-center">
                    <div>
                      <p className="text-xs text-gray-500 mb-1">MARQUE</p>
                      <p className="font-light">{vehicle.marque}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 mb-1">MODÈLE</p>
                      <p className="font-light">{vehicle.modele}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 mb-1">IMMATRICULATION</p>
                      <p className="text-amber-500 font-mono text-sm">{vehicle.plaque}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 mb-1">STATUT</p>
                      <p
                        className={`text-xs px-3 py-1 rounded-full w-fit ${
                          vehicle.statut === 'Disponible'
                            ? 'bg-green-500/20 text-green-400'
                            : 'bg-orange-500/20 text-orange-400'
                        }`}
                      >
                        {vehicle.statut}
                      </p>
                    </div>
                    <div className="text-right">
                      <button className="text-amber-500 hover:text-amber-400 text-sm">Gérer</button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* PARAMÈTRES */}
          {activeTab === 'settings' && (
            <div className="bg-gradient-to-br from-gray-900 to-gray-950 border border-amber-500/20 rounded-xl p-8">
              <h2 className="text-xl font-light mb-6">Paramètres Agence</h2>
              <div className="space-y-4">
                <div className="p-4 bg-gray-800/30 rounded-lg">
                  <p className="text-sm text-gray-400 mb-2">Nom de l'agence</p>
                  <input
                    type="text"
                    placeholder="Premium Cars"
                    className="w-full bg-gray-800/50 border border-gray-700 rounded px-3 py-2 text-white focus:border-amber-500"
                  />
                </div>
                <div className="p-4 bg-gray-800/30 rounded-lg">
                  <p className="text-sm text-gray-400 mb-2">Email de contact</p>
                  <input
                    type="email"
                    placeholder="contact@premiumcars.ma"
                    className="w-full bg-gray-800/50 border border-gray-700 rounded px-3 py-2 text-white focus:border-amber-500"
                  />
                </div>
                <button className="w-full bg-amber-600 hover:bg-amber-500 text-black font-light py-2 rounded transition mt-6">
                  Enregistrer les modifications
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}