'use client';

import { ArrowLeft, Mail, Phone, MapPin, Lock, CreditCard, LogOut, User, Eye, EyeOff, Trash2, Plus } from 'lucide-react';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

interface Address {
  id: number;
  type: string;
  street: string;
  city: string;
  zipCode: string;
}

export default function MonComptePage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState('profil');
  const [showPassword, setShowPassword] = useState(false);

  const [profile, setProfile] = useState({
    nom: 'Clean Concept26',
    email: 'clean@twizamobility.ma',
    telephone: '+212 6XX XXX XXX',
  });

  const [addresses, setAddresses] = useState<Address[]>([
    { id: 1, type: 'Domicile', street: '123 Rue Principale', city: 'Casablanca', zipCode: '20000' },
    { id: 2, type: 'Travail', street: '456 Avenue Commerce', city: 'Rabat', zipCode: '10000' },
  ]);

  const [cardData, setCardData] = useState({
    cardNumber: '•••• •••• •••• 4242',
    holderName: 'Clean Concept26',
    expiryDate: '12/26',
    cardType: 'Visa',
  });

  const [showAddAddress, setShowAddAddress] = useState(false);
  const [newAddress, setNewAddress] = useState({
    type: 'Domicile',
    street: '',
    city: '',
    zipCode: '',
  });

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
      {/* Navigation */}
      <nav className="border-b border-amber-500/10 py-6 px-6 bg-slate-950/80 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <button 
            onClick={() => router.push('/client/tableau-de-bord')}
            className="flex items-center space-x-2 text-amber-500 hover:text-amber-400 transition"
          >
            <ArrowLeft size={20} />
            <span className="font-light">Retour Dashboard</span>
          </button>
          <h1 className="text-2xl font-light text-amber-500">Mon Compte</h1>
          <div></div>
        </div>
      </nav>

      {/* Contenu */}
      <div className="py-12 px-6">
        <div className="max-w-4xl mx-auto">
          {/* Onglets */}
          <div className="flex space-x-4 mb-8 border-b border-amber-500/20">
            <button
              onClick={() => setActiveTab('profil')}
              className={`pb-4 px-4 font-light transition ${
                activeTab === 'profil'
                  ? 'text-amber-500 border-b-2 border-amber-500'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              Mon Profil
            </button>
            <button
              onClick={() => setActiveTab('adresses')}
              className={`pb-4 px-4 font-light transition ${
                activeTab === 'adresses'
                  ? 'text-amber-500 border-b-2 border-amber-500'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              Mes Adresses
            </button>
            <button
              onClick={() => setActiveTab('paiement')}
              className={`pb-4 px-4 font-light transition ${
                activeTab === 'paiement'
                  ? 'text-amber-500 border-b-2 border-amber-500'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              Paiement
            </button>
            <button
              onClick={() => setActiveTab('securite')}
              className={`pb-4 px-4 font-light transition ${
                activeTab === 'securite'
                  ? 'text-amber-500 border-b-2 border-amber-500'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              Sécurité
            </button>
          </div>

          {/* MON PROFIL */}
          {activeTab === 'profil' && (
            <div className="bg-gradient-to-br from-gray-900 to-gray-950 border border-amber-500/20 rounded-2xl p-8">
              <h2 className="text-2xl font-light mb-8">Informations Personnelles</h2>
              
              <div className="space-y-6">
                {/* Nom */}
                <div>
                  <label className="block text-sm text-amber-500 mb-3 font-light">NOM COMPLET</label>
                  <div className="relative">
                    <User className="absolute left-4 top-3.5 text-amber-500/50 w-5 h-5" />
                    <input
                      type="text"
                      value={profile.nom}
                      onChange={(e) => handleProfileChange('nom', e.target.value)}
                      className="w-full bg-gray-800/50 border border-gray-700 rounded-lg pl-12 pr-4 py-3 text-white focus:outline-none focus:border-amber-500 transition"
                    />
                  </div>
                </div>

                {/* Email */}
                <div>
                  <label className="block text-sm text-amber-500 mb-3 font-light">EMAIL</label>
                  <div className="relative">
                    <Mail className="absolute left-4 top-3.5 text-amber-500/50 w-5 h-5" />
                    <input
                      type="email"
                      value={profile.email}
                      onChange={(e) => handleProfileChange('email', e.target.value)}
                      className="w-full bg-gray-800/50 border border-gray-700 rounded-lg pl-12 pr-4 py-3 text-white focus:outline-none focus:border-amber-500 transition"
                    />
                  </div>
                </div>

                {/* Téléphone */}
                <div>
                  <label className="block text-sm text-amber-500 mb-3 font-light">TÉLÉPHONE</label>
                  <div className="relative">
                    <Phone className="absolute left-4 top-3.5 text-amber-500/50 w-5 h-5" />
                    <input
                      type="tel"
                      value={profile.telephone}
                      onChange={(e) => handleProfileChange('telephone', e.target.value)}
                      className="w-full bg-gray-800/50 border border-gray-700 rounded-lg pl-12 pr-4 py-3 text-white focus:outline-none focus:border-amber-500 transition"
                    />
                  </div>
                </div>

                {/* Bouton Sauvegarder */}
                <button className="w-full bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-black font-semibold py-3 rounded-lg transition mt-8">
                  Sauvegarder les modifications
                </button>
              </div>
            </div>
          )}

          {/* MES ADRESSES */}
          {activeTab === 'adresses' && (
            <div className="space-y-6">
              {addresses.map((addr) => (
                <div key={addr.id} className="bg-gradient-to-br from-gray-900 to-gray-950 border border-amber-500/20 rounded-xl p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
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

              {/* Ajouter adresse */}
              {!showAddAddress ? (
                <button
                  onClick={() => setShowAddAddress(true)}
                  className="w-full border border-dashed border-amber-500/30 hover:border-amber-500/50 rounded-xl p-6 text-amber-500 hover:text-amber-400 transition flex items-center justify-center space-x-2"
                >
                  <Plus size={20} />
                  <span>Ajouter une adresse</span>
                </button>
              ) : (
                <div className="bg-gradient-to-br from-gray-900 to-gray-950 border border-amber-500/20 rounded-xl p-6">
                  <h3 className="text-lg font-light mb-4">Nouvelle adresse</h3>
                  <div className="space-y-4">
                    <select
                      value={newAddress.type}
                      onChange={(e) => setNewAddress({ ...newAddress, type: e.target.value })}
                      className="w-full bg-gray-800/50 border border-gray-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-amber-500"
                    >
                      <option>Domicile</option>
                      <option>Travail</option>
                      <option>Autre</option>
                    </select>
                    <input
                      type="text"
                      placeholder="Rue et numéro"
                      value={newAddress.street}
                      onChange={(e) => setNewAddress({ ...newAddress, street: e.target.value })}
                      className="w-full bg-gray-800/50 border border-gray-700 rounded-lg px-4 py-2 text-white placeholder-gray-500 focus:outline-none focus:border-amber-500"
                    />
                    <input
                      type="text"
                      placeholder="Ville"
                      value={newAddress.city}
                      onChange={(e) => setNewAddress({ ...newAddress, city: e.target.value })}
                      className="w-full bg-gray-800/50 border border-gray-700 rounded-lg px-4 py-2 text-white placeholder-gray-500 focus:outline-none focus:border-amber-500"
                    />
                    <input
                      type="text"
                      placeholder="Code postal"
                      value={newAddress.zipCode}
                      onChange={(e) => setNewAddress({ ...newAddress, zipCode: e.target.value })}
                      className="w-full bg-gray-800/50 border border-gray-700 rounded-lg px-4 py-2 text-white placeholder-gray-500 focus:outline-none focus:border-amber-500"
                    />
                    <div className="flex space-x-3">
                      <button
                        onClick={handleAddAddress}
                        className="flex-1 bg-amber-600 hover:bg-amber-500 text-black font-semibold py-2 rounded-lg transition"
                      >
                        Ajouter
                      </button>
                      <button
                        onClick={() => setShowAddAddress(false)}
                        className="flex-1 bg-gray-700 hover:bg-gray-600 text-white font-semibold py-2 rounded-lg transition"
                      >
                        Annuler
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* PAIEMENT */}
          {activeTab === 'paiement' && (
            <div className="space-y-6">
              {/* Carte actuelle */}
              <div className="bg-gradient-to-br from-amber-900/20 to-amber-800/10 border border-amber-500/30 rounded-2xl p-8">
                <div className="flex items-center space-x-3 mb-6">
                  <CreditCard size={24} className="text-amber-500" />
                  <h3 className="text-xl font-light">Carte bancaire</h3>
                </div>
                
                <div className="space-y-4">
                  <div>
                    <p className="text-gray-400 text-sm mb-1">Numéro de carte</p>
                    <p className="text-white text-lg font-mono">{cardData.cardNumber}</p>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-gray-400 text-sm mb-1">Titulaire</p>
                      <p className="text-white">{cardData.holderName}</p>
                    </div>
                    <div>
                      <p className="text-gray-400 text-sm mb-1">Expire</p>
                      <p className="text-white">{cardData.expiryDate}</p>
                    </div>
                  </div>
                </div>

                <button className="w-full mt-6 bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-black font-semibold py-3 rounded-lg transition">
                  Mettre à jour la carte
                </button>
              </div>

              {/* Ajouter carte */}
              <div className="border border-dashed border-amber-500/30 hover:border-amber-500/50 rounded-xl p-8 text-center transition">
                <Plus size={24} className="text-amber-500 mx-auto mb-2" />
                <p className="text-amber-500 hover:text-amber-400 cursor-pointer">Ajouter une nouvelle carte</p>
              </div>
            </div>
          )}

          {/* SÉCURITÉ */}
          {activeTab === 'securite' && (
            <div className="space-y-6">
              {/* Changer mot de passe */}
              <div className="bg-gradient-to-br from-gray-900 to-gray-950 border border-amber-500/20 rounded-2xl p-8">
                <h3 className="text-xl font-light mb-6 flex items-center space-x-2">
                  <Lock size={20} className="text-amber-500" />
                  <span>Changer le mot de passe</span>
                </h3>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm text-amber-500 mb-2 font-light">MOT DE PASSE ACTUEL</label>
                    <div className="relative">
                      <input
                        type={showPassword ? 'text' : 'password'}
                        placeholder="••••••••"
                        className="w-full bg-gray-800/50 border border-gray-700 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-amber-500 transition"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm text-amber-500 mb-2 font-light">NOUVEAU MOT DE PASSE</label>
                    <div className="relative">
                      <input
                        type={showPassword ? 'text' : 'password'}
                        placeholder="••••••••"
                        className="w-full bg-gray-800/50 border border-gray-700 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-amber-500 transition"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm text-amber-500 mb-2 font-light">CONFIRMER MOT DE PASSE</label>
                    <div className="relative">
                      <input
                        type={showPassword ? 'text' : 'password'}
                        placeholder="••••••••"
                        className="w-full bg-gray-800/50 border border-gray-700 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-amber-500 transition"
                      />
                      <button
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-4 top-3.5 text-gray-500 hover:text-amber-500 transition"
                      >
                        {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                      </button>
                    </div>
                  </div>

                  <button className="w-full bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-black font-semibold py-3 rounded-lg transition mt-6">
                    Mettre à jour le mot de passe
                  </button>
                </div>
              </div>

              {/* Déconnexion */}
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