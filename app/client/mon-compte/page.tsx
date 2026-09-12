'use client';

import { ArrowLeft, Mail, Phone, MapPin, Lock, CreditCard, LogOut, User, Eye, EyeOff, Trash2, Plus, Loader } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@supabase/supabase-js';

interface Address {
  id: number;
  type: string;
  street: string;
  city: string;
  zipCode: string;
}

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
const supabase = createClient(supabaseUrl, supabaseKey);

export default function MonComptePage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState('profil');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [userId] = useState('1');

  const [profile, setProfile] = useState({
    nom: '',
    email: '',
    telephone: '',
    adresse: '',
  });

  const [cardData, setCardData] = useState({
    cardNumber: '',
    expiryDate: '',
  });

  const [addresses, setAddresses] = useState<Address[]>([
    { id: 1, type: 'Domicile', street: '123 Rue Principale', city: 'Casablanca', zipCode: '20000' },
  ]);

  const [showAddAddress, setShowAddAddress] = useState(false);
  const [newAddress, setNewAddress] = useState({
    type: 'Domicile',
    street: '',
    city: '',
    zipCode: '',
  });

  useEffect(() => {
    const loadProfile = async () => {
      try {
        setLoading(true);
        
        const { data, error } = await supabase
          .from('clients')
          .select('*')
          .eq('id', userId)
          .single();

        if (error) {
          console.error('Erreur:', error);
          return;
        }

        if (data) {
          setProfile({
            nom: data.name || '',
            email: data.email || '',
            telephone: data.phone || '',
            adresse: data.address || '',
          });

          setCardData({
            cardNumber: data.card_number ? `â€¢â€¢â€¢â€¢ â€¢â€¢â€¢â€¢ â€¢â€¢â€¢â€¢ ${data.card_number.slice(-4)}` : '',
            expiryDate: data.card_expiry || '',
          });
        }
      } catch (err) {
        console.error('Erreur:', err);
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, [userId]);

  const handleSaveProfile = async () => {
    try {
      setLoading(true);

      const { error } = await supabase
        .from('clients')
        .update({
          name: profile.nom,
          email: profile.email,
          phone: profile.telephone,
          address: profile.adresse,
        })
        .eq('id', userId);

      if (error) {
        alert('Erreur: ' + error.message);
      } else {
        alert('âœ… Profil sauvegardÃ©!');
      }
    } catch (err) {
      console.error('Erreur:', err);
      alert('Erreur lors de la sauvegarde');
    } finally {
      setLoading(false);
    }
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
    if (confirm('ÃŠtes-vous sÃ»r de vouloir vous dÃ©connecter?')) {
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
          <h1 className="text-2xl font-light text-amber-500">Mon Compte</h1>
          <div></div>
        </div>
      </nav>

      <div className="py-12 px-6">
        <div className="max-w-4xl mx-auto">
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
              SÃ©curitÃ©
            </button>
          </div>

          {activeTab === 'profil' && (
            <div className="bg-gradient-to-br from-gray-900 to-gray-950 border border-amber-500/20 rounded-2xl p-8">
              <h2 className="text-2xl font-light mb-8">Informations Personnelles</h2>
              
              {loading ? (
                <div className="flex items-center justify-center py-8">
                  <Loader className="animate-spin text-amber-500" size={24} />
                </div>
              ) : (
                <div className="space-y-6">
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

                  <div>
                    <label className="block text-sm text-amber-500 mb-3 font-light">TÃ‰LÃ‰PHONE</label>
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

                  <div>
                    <label className="block text-sm text-amber-500 mb-3 font-light">ADRESSE</label>
                    <div className="relative">
                      <MapPin className="absolute left-4 top-3.5 text-amber-500/50 w-5 h-5" />
                      <input
                        type="text"
                        value={profile.adresse}
                        onChange={(e) => handleProfileChange('adresse', e.target.value)}
                        className="w-full bg-gray-800/50 border border-gray-700 rounded-lg pl-12 pr-4 py-3 text-white focus:outline-none focus:border-amber-500 transition"
                      />
                    </div>
                  </div>

                  <button
                    onClick={handleSaveProfile}
                    disabled={loading}
                    className="w-full bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-black font-semibold py-3 rounded-lg transition mt-8 disabled:opacity-50 flex items-center justify-center space-x-2"
                  >
                    {loading ? <Loader className="animate-spin" size={20} /> : null}
                    <span>Sauvegarder les modifications</span>
                  </button>
                </div>
              )}
            </div>
          )}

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
                      placeholder="Rue et numÃ©ro"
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

          {activeTab === 'paiement' && (
            <div className="space-y-6">
              <div className="bg-gradient-to-br from-amber-900/20 to-amber-800/10 border border-amber-500/30 rounded-2xl p-8">
                <div className="flex items-center space-x-3 mb-6">
                  <CreditCard size={24} className="text-amber-500" />
                  <h3 className="text-xl font-light">Carte bancaire</h3>
                </div>
                
                <div className="space-y-4">
                  <div>
                    <p className="text-gray-400 text-sm mb-1">NumÃ©ro de carte</p>
                    <p className="text-white text-lg font-mono">{cardData.cardNumber || 'Aucune carte enregistrÃ©e'}</p>
                  </div>
                  <div>
                    <p className="text-gray-400 text-sm mb-1">Expire</p>
                    <p className="text-white">{cardData.expiryDate || '-'}</p>
                  </div>
                </div>

                <button className="w-full mt-6 bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-black font-semibold py-3 rounded-lg transition">
                  Mettre Ã  jour la carte
                </button>
              </div>
            </div>
          )}

          {activeTab === 'securite' && (
            <div className="space-y-6">
              <button
                onClick={handleLogout}
                className="w-full bg-gradient-to-r from-red-900/50 to-red-800/50 hover:from-red-900 hover:to-red-800 border border-red-500/30 text-red-400 hover:text-red-300 font-semibold py-3 rounded-lg transition flex items-center justify-center space-x-2"
              >
                <LogOut size={20} />
                <span>DÃ©connexion</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}