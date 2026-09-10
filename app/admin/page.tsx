'use client';

import { useState } from 'react';
import { Home, Menu, X, BarChart3, Users, Car, DollarSign, AlertCircle } from 'lucide-react';

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('overview');
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const tabs = [
    { id: 'overview', label: 'Vue d\'ensemble' },
    { id: 'reservations', label: 'Réservations' },
    { id: 'agencies', label: 'Agences' },
    { id: 'blacklist', label: 'Blacklist' },
    { id: 'support', label: 'Support' },
    { id: 'finances', label: 'Finances' },
  ];

  const stats = [
    { label: 'Agences', value: '24', icon: Home },
    { label: 'Réservations', value: '1,247', icon: Car },
    { label: 'Clients', value: '3,891', icon: Users },
    { label: 'Revenu (MAD)', value: '142,500', icon: DollarSign },
  ];

  const reservations = [
    { id: 1, client: 'Mohammed Alaoui', agence: 'Hertz Rabat', voiture: 'Dacia Sandero', montant: '850 MAD', commission: '85 MAD', statut: 'Confirmée', date: '2026-09-11' },
    { id: 2, client: 'Fatima Bennani', agence: 'Budget Casablanca', voiture: 'Toyota Corolla', montant: '1200 MAD', commission: '120 MAD', statut: 'En cours', date: '2026-09-10' },
    { id: 3, client: 'Karim Safi', agence: 'Avis Fes', voiture: 'Renault Clio', montant: '650 MAD', commission: '65 MAD', statut: 'Confirmée', date: '2026-09-09' },
  ];

  const agencies = [
    { id: 1, nom: 'Hertz Rabat', ville: 'Rabat', statut: 'active', acces: 'OK', reservations: 342, rating: 4.8 },
    { id: 2, nom: 'Budget Casablanca', ville: 'Casablanca', statut: 'active', acces: 'OK', reservations: 256, rating: 4.5 },
    { id: 3, nom: 'Avis Fes', ville: 'Fes', statut: 'active', acces: 'OK', reservations: 189, rating: 4.6 },
  ];

  const tickets = [
    { id: 1, client: 'Youssef Morocco', agence: 'Budget Casablanca', probleme: 'Rayure sur portière', priorite: 'Haute', statut: 'Ouvert' },
    { id: 2, client: 'Amina Tazi', agence: 'Hertz Rabat', probleme: 'Pneu crevé', priorite: 'Critique', statut: 'Ouvert' },
  ];

  const finances = [
    { id: 1, agence: 'Hertz Rabat', commissions: '45,230 MAD', paiements: '45,230 MAD', solde: '0 MAD', statut: 'Payé' },
    { id: 2, agence: 'Budget Casablanca', commissions: '32,120 MAD', paiements: '25,000 MAD', solde: '7,120 MAD', statut: 'En attente' },
  ];

  const getStatusColor = (status: string) => {
    if (status === 'active' || status === 'Confirmée' || status === 'Payé' || status === 'OK') return 'bg-green-900/30 text-green-400';
    if (status === 'En cours' || status === 'En attente') return 'bg-blue-900/30 text-blue-400';
    if (status === 'Ouvert') return 'bg-orange-900/30 text-orange-400';
    return 'bg-gray-900/30 text-gray-400';
  };

  return (
    <div className="flex h-screen bg-black text-white">
      {/* Sidebar */}
      <div className={`${sidebarOpen ? 'w-64' : 'w-20'} bg-black border-r border-amber-900/30 transition-all duration-300 flex flex-col`}>
        <div className="p-6 border-b border-amber-900/30">
          <h1 className="text-2xl font-light text-amber-500">{sidebarOpen ? 'Twiza' : 'T'}</h1>
        </div>

        <nav className="flex-1 p-4">
          <button className="w-full flex items-center space-x-3 px-4 py-3 rounded bg-amber-900/20 border border-amber-500/50 text-amber-500">
            <Home size={20} />
            {sidebarOpen && <span>Dashboard</span>}
          </button>
        </nav>

        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="p-4 border-t border-amber-900/30 hover:bg-amber-900/10 transition"
        >
          {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-auto bg-gradient-to-br from-black to-gray-950">
        <div className="p-8">
          <h1 className="text-4xl font-light text-amber-500 mb-8">Dashboard Administrateur</h1>

          {/* Tabs */}
          <div className="flex space-x-1 mb-8 border-b border-amber-900/30 overflow-x-auto">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-6 py-3 font-light border-b-2 transition whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'border-amber-500 text-amber-500'
                    : 'border-transparent text-gray-400 hover:text-amber-500'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Overview */}
          {activeTab === 'overview' && (
            <>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                {stats.map((stat, idx) => {
                  const Icon = stat.icon;
                  return (
                    <div key={idx} className="bg-gradient-to-br from-gray-900 to-gray-950 border border-amber-900/30 rounded-lg p-6 hover:border-amber-500/50 transition">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-gray-400 text-sm mb-2">{stat.label}</p>
                          <p className="text-3xl font-light text-amber-500">{stat.value}</p>
                        </div>
                        <Icon size={32} className="text-amber-500 opacity-60" />
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-gradient-to-br from-gray-900 to-gray-950 border border-amber-900/30 rounded-lg p-6">
                  <h3 className="text-xl font-light text-amber-500 mb-4">Dernières Réservations</h3>
                  <div className="space-y-3">
                    {reservations.slice(0, 3).map((res) => (
                      <div key={res.id} className="border-b border-gray-700 pb-3">
                        <p className="text-white text-sm">{res.client}</p>
                        <p className="text-gray-400 text-xs">{res.agence}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-gradient-to-br from-gray-900 to-gray-950 border border-amber-900/30 rounded-lg p-6">
                  <h3 className="text-xl font-light text-amber-500 mb-4">Tickets SAV</h3>
                  <div className="space-y-3">
                    {tickets.map((ticket) => (
                      <div key={ticket.id} className="border-b border-gray-700 pb-3">
                        <p className="text-white text-sm">{ticket.client}</p>
                        <p className="text-gray-400 text-xs">{ticket.probleme}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </>
          )}

          {/* Reservations */}
          {activeTab === 'reservations' && (
            <div className="bg-gradient-to-br from-gray-900 to-gray-950 border border-amber-900/30 rounded-lg p-6 overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="border-b border-amber-900/30">
                  <tr>
                    <th className="text-left py-3 text-amber-500 font-light">Client</th>
                    <th className="text-left py-3 text-amber-500 font-light">Agence</th>
                    <th className="text-left py-3 text-amber-500 font-light">Montant</th>
                    <th className="text-left py-3 text-amber-500 font-light">Commission</th>
                    <th className="text-left py-3 text-amber-500 font-light">Statut</th>
                  </tr>
                </thead>
                <tbody>
                  {reservations.map((res) => (
                    <tr key={res.id} className="border-b border-gray-800 hover:bg-gray-800/30">
                      <td className="py-3">{res.client}</td>
                      <td className="py-3 text-gray-400">{res.agence}</td>
                      <td className="py-3">{res.montant}</td>
                      <td className="py-3 text-amber-500">{res.commission}</td>
                      <td className="py-3">
                        <span className={`text-xs px-3 py-1 rounded ${getStatusColor(res.statut)}`}>
                          {res.statut}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Agencies */}
          {activeTab === 'agencies' && (
            <div className="bg-gradient-to-br from-gray-900 to-gray-950 border border-amber-900/30 rounded-lg p-6 overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="border-b border-amber-900/30">
                  <tr>
                    <th className="text-left py-3 text-amber-500 font-light">Nom</th>
                    <th className="text-left py-3 text-amber-500 font-light">Ville</th>
                    <th className="text-left py-3 text-amber-500 font-light">Statut</th>
                    <th className="text-left py-3 text-amber-500 font-light">Réservations</th>
                    <th className="text-left py-3 text-amber-500 font-light">Rating</th>
                  </tr>
                </thead>
                <tbody>
                  {agencies.map((agency) => (
                    <tr key={agency.id} className="border-b border-gray-800 hover:bg-gray-800/30">
                      <td className="py-3">{agency.nom}</td>
                      <td className="py-3">{agency.ville}</td>
                      <td className="py-3">
                        <span className={`text-xs px-3 py-1 rounded ${getStatusColor(agency.statut)}`}>
                          {agency.statut}
                        </span>
                      </td>
                      <td className="py-3">{agency.reservations}</td>
                      <td className="py-3 text-amber-500">⭐ {agency.rating}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Support */}
          {activeTab === 'support' && (
            <div className="bg-gradient-to-br from-gray-900 to-gray-950 border border-amber-900/30 rounded-lg p-6 overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="border-b border-amber-900/30">
                  <tr>
                    <th className="text-left py-3 text-amber-500 font-light">Client</th>
                    <th className="text-left py-3 text-amber-500 font-light">Problème</th>
                    <th className="text-left py-3 text-amber-500 font-light">Priorité</th>
                    <th className="text-left py-3 text-amber-500 font-light">Statut</th>
                  </tr>
                </thead>
                <tbody>
                  {tickets.map((ticket) => (
                    <tr key={ticket.id} className="border-b border-gray-800 hover:bg-gray-800/30">
                      <td className="py-3">{ticket.client}</td>
                      <td className="py-3">{ticket.probleme}</td>
                      <td className="py-3">
                        <span className={`text-xs px-3 py-1 rounded ${getStatusColor(ticket.priorite)}`}>
                          {ticket.priorite}
                        </span>
                      </td>
                      <td className="py-3">
                        <span className={`text-xs px-3 py-1 rounded ${getStatusColor(ticket.statut)}`}>
                          {ticket.statut}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Finances */}
          {activeTab === 'finances' && (
            <div className="bg-gradient-to-br from-gray-900 to-gray-950 border border-amber-900/30 rounded-lg p-6 overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="border-b border-amber-900/30">
                  <tr>
                    <th className="text-left py-3 text-amber-500 font-light">Agence</th>
                    <th className="text-left py-3 text-amber-500 font-light">Commissions</th>
                    <th className="text-left py-3 text-amber-500 font-light">Paiements</th>
                    <th className="text-left py-3 text-amber-500 font-light">Solde</th>
                    <th className="text-left py-3 text-amber-500 font-light">Statut</th>
                  </tr>
                </thead>
                <tbody>
                  {finances.map((fin) => (
                    <tr key={fin.id} className="border-b border-gray-800 hover:bg-gray-800/30">
                      <td className="py-3">{fin.agence}</td>
                      <td className="py-3 text-amber-500">{fin.commissions}</td>
                      <td className="py-3 text-green-400">{fin.paiements}</td>
                      <td className="py-3">{fin.solde}</td>
                      <td className="py-3">
                        <span className={`text-xs px-3 py-1 rounded ${getStatusColor(fin.statut)}`}>
                          {fin.statut}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Blacklist & Overview placeholders */}
          {(activeTab === 'blacklist') && (
            <div className="bg-gradient-to-br from-gray-900 to-gray-950 border border-amber-900/30 rounded-lg p-12 text-center">
              <p className="text-gray-400">Section Blacklist — à configurer</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}