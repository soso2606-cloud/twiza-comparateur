'use client';

import { ArrowLeft, Mail, Phone, MapPin, LogOut, User, Trash2, Plus, Heart, History, Star, Settings } from 'lucide-react';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

interface Address {
  id: number;
  type: string;
  street: string;
  city: string;
  zipCode: string;
}

interface Reservation {
  id: number;
  voiture: string;
  dates: string;
  prix: string;
  status: string;
}

export default function MonComptePage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState('profil');
  const [loading, setLoading] = useState(false);

  const [profile, setProfile] = useState({
    nom: 'Clean',
    email: 'clean@twiza.ma',
    telephone: '+212 6XX XXX XXX',
    adresse: 'Témara, Rabat-Salé-Témara',
  });

  const [addresses, setAddresses] = useState<Address[]>([
    { id: 1, type: 'Domicile', street: '123 Rue Principale', city: 'Casablanca', zipCode: '20000' },
  ]);

  const [reservations] = useState<Reservation[]>([
    { id: 1, voiture: 'BMW 320i', dates: '15/09/2026 → 20/09/2026', prix: '2500 DH', status: 'Confirmée' },
    { id: 2, voiture: 'Mercedes C200', dates: '01/10/2026 → 05/10/2026', prix: '1800 DH', status: 'Annulée' },
  ]);

  const [showAddAddress, setShowAddAddress] = useState(false);
  const [newAddress, setNewAddress] = useState({
    type: 'Domicile',
    street: '',
    city: '',
    zipCode: '',
  });

  const handleSaveProfile = async () => {
    setLoading(true);
    setTimeout(() => {
      alert('✅ Profil sauvegardé!');
      setLoading(false);
    }, 1000);
  };

  const handleProfileChange = (field: string, value: string) => {
    setProfile({ ...profile, [field]: value });
  };

  const handleAddAddress = () => {
    if (newAddress.street && newAddress.city && newAddress.zipCode) {
      setAddresses([...addresses, { id: addresses.length + 1, ...newAddress }]);
      setNewAddress({ type: 'Domicile', street: '', city: '', zipCode: '' });
      setShowAddAddress(false);
    }
  };

  const handleDeleteAddress = (id: number) => {
    setAddresses(addresses.filter(addr => addr.id !== id));
  };

  const handleLogout = () => {
    if (confirm('Êtes-vous sûr de vouloir vous déconnecter?')) {
      router.push('/client/connexion');
    }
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
          <h1 className="text-2xl font-light text-amber-500">Mon Compte — {profile.nom}</h1>
          <div></div>
        </div>
      </nav>

      <div className="py-12 px-6">
        <div className="max-w-4xl mx-auto">
          <div className="flex space-x-4 mb-8 border-b border-amber-500/20 overflow-x-auto">
            <button
              onClick={() => setActiveTab('profil')}
              className={`pb-4 px-4 font-light transition whitespace-nowrap ${
                activeTab === 'profil'
                  ? 'text-amber-500 border-b-2 border-amber-500'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              Profil
            </button>
            <button
              onClick={() => setActiveTab('adresses')}
              className={`pb-4 px-4 font-light transition whitespace-nowrap ${
                activeTab === 'adresses'
                  ? 'text-amber-500 border-b-2 border-amber-500'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              Adresses
            </button>
            <button
              onClick={() => setActiveTab('historique')}
              className={`pb-4 px-4 font-light transition whitespace-nowrap ${
                activeTab === 'historique'
                  ? 'text-amber-500 border-b-2 border-amber-500'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              Historique
            </button>
            <button
              onClick={() => setActiveTab('paiement')}
              className={`pb-4 px-4 font-light transition whitespace-nowrap ${
                activeTab === 'paiement'
                  ? 'text-amber-500 border-b-2 border-amber-500'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              Paiement
            </button>
            <button
              onClick={() => setActiveTab('preferences')}
              className={`pb-4 px-4 font-light transition whitespace-nowrap ${
                activeTab === 'preferences'
                  ? 'text-amber-500 border-b-2 border-amber-500'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              Préférences
            </button>
            <button
              onClick={() => setActiveTab('securite')}
              className={`pb-4 px-4 font-light transition whitespace-nowrap ${
                activeTab === 'securite'
                  ? 'text-amber-500 border-b-2 border-amber-500'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              Sécurité
            </button>
          </div>

          {/* PROFIL */}
          {activeTab === 'profil' && (
            <div className="bg-gradient-to-br from-gray-900 to-gray-950 border border-amber-500/20 rounded-2xl p-8">
              <h2 className="text-2xl font-light mb-8">Informations Personnelles</h2>
              <div className="space-y-6">
                <div>
                  <label className="block text-sm text-amber-500 mb-3 font-light">NOM</label>
                  <input
                    type="text"
                    value={profile.nom}
                    onChange={(e) => handleProfileChange('nom', e.target.value)}
                    className="w-full bg-gray-800/50 border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="block text-sm text-amber-500 mb-3 font-light">EMAIL</label>
                  <input
                    type="email"
                    value={profile.email}
                    onChange={(e) => handleProfileChange('email', e.target.value)}
                    className="w-full bg-gray-800/50 border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="block text-sm text-amber-500 mb-3 font-light">TÉLÉPHONE</label>
                  <input
                    type="tel"
                    value={profile.telephone}
                    onChange={(e) => handleProfileChange('telephone', e.target.value)}
                    className="w-full bg-gray-800/50 border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="block text-sm text-amber-500 mb-3 font-light">ADRESSE</label>
                  <input
                    type="text"
                    value={profile.adresse}
                    onChange={(e) => handleProfileChange('adresse', e.target.value)}
                    className="w-full bg-gray-800/50 border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
                <button
                  onClick={handleSaveProfile}
                  disabled={loading}
                  className="w-full bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-black font-semibold py-3 rounded-lg transition mt-8 disabled:opacity-50"
                >
                  Sauvegarder
                </button>
              </div>
            </div>
          )}

          {/* ADRESSES */}
          {activeTab === 'adresses' && (
            <div className="space-y-6">
              {addresses.map((addr) => (
                <div key={addr.id} className="bg-gradient-to-br from-gray-900 to-gray-950 border border-amber-500/20 rounded-xl p-6">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center space-x-2 mb-2">
                        <MapPin size={18} className="text-amber-500" />
                        <span className="font-semibold text-amber-500">{addr.type}</span>
                      </div>
                      <p className="text-gray-300 mb-1">{addr.street}</p>
                      <p className="text-gray-400 text-sm">{addr.city} {addr.zipCode}</p>
                    </div>
                    <button
                      onClick={() => handleDeleteAddress(addr.id)}
                      className="text-gray-400 hover:text-red-400 transition"
                    >
                      <Trash2 size={20} />
                    </button>
                  </div>
                </div>
              ))}
              {!showAddAddress ? (
                <button
                  onClick={() => setShowAddAddress(true)}
                  className="w-full border border-dashed border-amber-500/30 hover:border-amber-500/50 rounded-xl p-6 text-amber-500 flex items-center justify-center space-x-2"
                >
                  <Plus size={20} />
                  <span>Ajouter une adresse</span>
                </button>
              ) : (
                <div className="bg-gradient-to-br from-gray-900 to-gray-950 border border-amber-500/20 rounded-xl p-6">
                  <h3 className="text-lg font-light mb-4">Nouvelle adresse</h3>
                  <div className="space-y-4">
                    <input type="text" placeholder="Rue" value={newAddress.street} onChange={(e) => setNewAddress({ ...newAddress, street: e.target.value })} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white" />
                    <input type="text" placeholder="Ville" value={newAddress.city} onChange={(e) => setNewAddress({ ...newAddress, city: e.target.value })} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white" />
                    <input type="text" placeholder="Code postal" value={newAddress.zipCode} onChange={(e) => setNewAddress({ ...newAddress, zipCode: e.target.value })} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white" />
                    <div className="flex space-x-3">
                      <button onClick={handleAddAddress} className="flex-1 bg-amber-600 hover:bg-amber-500 text-black font-semibold py-2 rounded-lg">Ajouter</button>
                      <button onClick={() => setShowAddAddress(false)} className="flex-1 bg-gray-700 text-white font-semibold py-2 rounded-lg">Annuler</button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* HISTORIQUE */}
          {activeTab === 'historique' && (
            <div className="space-y-4">
              <h2 className="text-2xl font-light mb-6">Vos réservations</h2>
              {reservations.map((res) => (
                <div key={res.id} className="bg-gradient-to-br from-gray-900 to-gray-950 border border-amber-500/20 rounded-xl p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-lg font-semibold text-amber-500">{res.voiture}</h3>
                      <p className="text-gray-400 text-sm">{res.dates}</p>
                      <p className="text-amber-500 font-semibold mt-2">{res.prix}</p>
                    </div>
                    <div className="flex flex-col space-y-2">
                      <span className={`px-3 py-1 rounded text-xs font-light ${res.status === 'Confirmée' ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>{res.status}</span>
                      <button onClick={() => router.push(`/avis/${res.id}`)} className="text-amber-500 hover:text-amber-400 text-sm">Laisser un avis</button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* PAIEMENT */}
          {activeTab === 'paiement' && (
            <div className="bg-gradient-to-br from-amber-900/20 to-amber-800/10 border border-amber-500/30 rounded-2xl p-8">
              <h3 className="text-xl font-light mb-6">Gestion du paiement</h3>
              <div className="space-y-4 mb-6">
                <p className="text-gray-300">Carte: •••• •••• •••• 4242</p>
                <p className="text-gray-400 text-sm">Expire: 12/25</p>
              </div>
              <button className="w-full bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-black font-semibold py-3 rounded-lg">
                Mettre à jour la carte
              </button>
            </div>
          )}

          {/* PRÉFÉRENCES */}
          {activeTab === 'preferences' && (
            <div className="bg-gradient-to-br from-gray-900 to-gray-950 border border-amber-500/20 rounded-2xl p-8">
              <h2 className="text-2xl font-light mb-8">Vos préférences</h2>
              <div className="space-y-4">
                <label className="flex items-center space-x-3 p-4 bg-gray-800/30 rounded-lg cursor-pointer">
                  <input type="checkbox" defaultChecked className="w-4 h-4" />
                  <span>Recevoir les notifications par email</span>
                </label>
                <label className="flex items-center space-x-3 p-4 bg-gray-800/30 rounded-lg cursor-pointer">
                  <input type="checkbox" defaultChecked className="w-4 h-4" />
                  <span>Recevoir les offres spéciales</span>
                </label>
                <label className="flex items-center space-x-3 p-4 bg-gray-800/30 rounded-lg cursor-pointer">
                  <input type="checkbox" className="w-4 h-4" />
                  <span>Partager mes données avec les agences</span>
                </label>
              </div>
            </div>
          )}

          {/* SÉCURITÉ */}
          {activeTab === 'securite' && (
            <div className="space-y-6">
              <button
                onClick={handleLogout}
                className="w-full bg-gradient-to-r from-red-900/50 to-red-800/50 hover:from-red-900 hover:to-red-800 border border-red-500/30 text-red-400 hover:text-red-300 font-semibold py-3 rounded-lg transition flex items-center justify-center space-x-2"
              >
                <LogOut size={20} />
                <span>Déconnexion</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}