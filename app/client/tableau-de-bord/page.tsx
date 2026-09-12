'use client';

import { LogOut, Search, Heart, MapPin, Calendar, Settings, Bell, User, Lock, Users, Palette, Share2, MessageSquare, ChevronRight, Star, Home, Gift, HelpCircle, Camera } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

export default function ClientTableauDeBordPage() {
  const router = useRouter();
  const [activeSection, setActiveSection] = useState('reservations');
  const [showNotifications, setShowNotifications] = useState(false);
  const [userProfile, setUserProfile] = useState({
    nom: 'Clean Concept26',
    email: 'client@example.com',
    telephone: '+212 612345678',
    niveau: 'Explorateur',
    avatar: 'C'
  });

  const reservations = [
    {
      id: 1,
      ville: 'Casablanca',
      voiture: 'BMW 320i',
      agence: 'Premium Cars',
      debut: '15/09/2026',
      fin: '20/09/2026',
      prix: '2500 DH',
      statut: 'Confirmée',
    },
    {
      id: 2,
      ville: 'Marrakech',
      voiture: 'Toyota Prius',
      agence: 'Eco Rent',
      debut: '01/10/2026',
      fin: '05/10/2026',
      prix: '1800 DH',
      statut: 'En attente',
    },
  ];

  const historique = [
    { id: 1, ville: 'Tanger', voiture: 'Mercedes C-Class', debut: '08/09/2026', fin: '10/09/2026', prix: '3200 DH', statut: 'Terminée' },
    { id: 2, ville: 'Agadir', voiture: 'Honda Civic', debut: '01/09/2026', fin: '05/09/2026', prix: '1500 DH', statut: 'Terminée' },
  ];

  const favoris = [
    { id: 1, ville: 'Agadir', agence: 'Sunny Cars' },
    { id: 2, ville: 'Fès', agence: 'Classic Rent' },
  ];

  const adressesSauvegardees = [
    { id: 1, nom: 'Domicile', adresse: '123 Rue Mohammed V, Rabat 10000' },
    { id: 2, nom: 'Bureau', adresse: '456 Boulevard Hassan II, Casablanca 20000' },
    { id: 3, nom: 'Gare routière', adresse: 'Gare CTM, Fès 30000' },
  ];

  const avis = [
    { id: 1, agence: 'Premium Cars', note: 5, texte: 'Excellent service ! Très recommandé.', date: '20/09/2026' },
    { id: 2, agence: 'Eco Rent', note: 4, texte: 'Bon rapport qualité-prix.', date: '05/09/2026' },
  ];

  const points = {
    total: 2450,
    niveau: 'Explorateur',
    progressionNiveau: 65,
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 text-white pb-24 md:pb-0">
      {/* Header Desktop */}
      <header className="hidden md:block border-b border-amber-500/10 py-6 px-6 bg-slate-950/80 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <button 
            onClick={() => router.push('/')}
            className="text-2xl font-light text-amber-500 hover:text-amber-400 transition"
          >
            Twiza Mobility
          </button>
          <div className="flex items-center space-x-6">
            <button
              onClick={() => setShowNotifications(!showNotifications)}
              className="relative text-gray-400 hover:text-amber-500 transition"
            >
              <Bell size={24} />
              <span className="absolute -top-2 -right-2 w-5 h-5 bg-red-500 rounded-full text-xs flex items-center justify-center">2</span>
            </button>
            <button
              onClick={() => router.push('/')}
              className="flex items-center space-x-2 text-gray-400 hover:text-amber-500 transition"
            >
              <LogOut size={20} />
              <span>Déconnexion</span>
            </button>
          </div>
        </div>
      </header>

      {/* Header Mobile */}
      <header className="md:hidden bg-gradient-to-r from-blue-600 to-blue-700 text-white py-4 px-4 sticky top-0 z-40">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-full bg-amber-500 flex items-center justify-center text-black font-bold">
              {userProfile.avatar}
            </div>
            <div>
              <h2 className="font-semibold text-white">Bonjour {userProfile.nom.split(' ')[0]}</h2>
              <p className="text-blue-100 text-xs">{userProfile.niveau}</p>
            </div>
          </div>
          <button className="relative text-white">
            <Bell size={24} />
            <span className="absolute -top-2 -right-2 w-5 h-5 bg-red-500 rounded-full text-xs flex items-center justify-center">2</span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 md:px-6 py-8">
        {/* Desktop Profile Card */}
        <div className="hidden md:block bg-gradient-to-r from-amber-600 to-amber-500 rounded-2xl p-8 mb-8 text-black">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-light mb-2">Bienvenue, {userProfile.nom.split(' ')[0]}</h1>
              <p className="text-amber-900">{userProfile.niveau} · Member depuis 2026</p>
            </div>
            <div className="w-20 h-20 rounded-full bg-white/30 flex items-center justify-center">
              <User size={40} className="text-black" />
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-8">
          <button
            onClick={() => router.push('/')}
            className="bg-gradient-to-br from-gray-900 to-gray-950 border border-amber-500/20 hover:border-amber-500/50 rounded-xl p-6 transition group text-left"
          >
            <Search className="text-amber-500 mb-3" size={32} />
            <h3 className="font-semibold mb-1 text-sm">Nouvelle recherche</h3>
            <p className="text-gray-400 text-xs">Trouvez une voiture</p>
          </button>

          <button
            onClick={() => setActiveSection('favoris')}
            className="bg-gradient-to-br from-gray-900 to-gray-950 border border-amber-500/20 hover:border-amber-500/50 rounded-xl p-6 transition group text-left"
          >
            <Heart className="text-amber-500 mb-3" size={32} />
            <h3 className="font-semibold mb-1 text-sm">Mes favoris</h3>
            <p className="text-gray-400 text-xs">{favoris.length} favoris</p>
          </button>

          <button
            onClick={() => setActiveSection('reservations')}
            className="bg-gradient-to-br from-gray-900 to-gray-950 border border-amber-500/20 hover:border-amber-500/50 rounded-xl p-6 transition group text-left"
          >
            <MapPin className="text-amber-500 mb-3" size={32} />
            <h3 className="font-semibold mb-1 text-sm">Réservations</h3>
            <p className="text-gray-400 text-xs">{reservations.length} active(s)</p>
          </button>

          <button
            onClick={() => setActiveSection('fidelite')}
            className="bg-gradient-to-br from-gray-900 to-gray-950 border border-amber-500/20 hover:border-amber-500/50 rounded-xl p-6 transition group text-left"
          >
            <Gift className="text-amber-500 mb-3" size={32} />
            <h3 className="font-semibold mb-1 text-sm">Points</h3>
            <p className="text-gray-400 text-xs">{points.total} pts</p>
          </button>

          <button
            onClick={() => setActiveSection('compte')}
            className="bg-gradient-to-br from-gray-900 to-gray-950 border border-amber-500/20 hover:border-amber-500/50 rounded-xl p-6 transition group text-left"
          >
            <User className="text-amber-500 mb-3" size={32} />
            <h3 className="font-semibold mb-1 text-sm">Mon compte</h3>
            <p className="text-gray-400 text-xs">Gérer mon profil</p>
          </button>
        </div>

        {/* Content Sections */}

        {/* RÉSERVATIONS */}
        {activeSection === 'reservations' && (
          <div>
            <h2 className="text-2xl font-light mb-6">Mes réservations actives</h2>
            <div className="space-y-4 mb-12">
              {reservations.length > 0 ? (
                reservations.map((reservation) => (
                  <div
                    key={reservation.id}
                    className="bg-gradient-to-br from-gray-900 to-gray-950 border border-amber-500/10 hover:border-amber-500/30 rounded-xl p-6 transition"
                  >
                    <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-4">
                      <div>
                        <div className="text-xs text-gray-500 mb-1">VILLE</div>
                        <div className="font-semibold text-white flex items-center space-x-2">
                          <MapPin size={16} className="text-amber-500" />
                          <span>{reservation.ville}</span>
                        </div>
                      </div>
                      <div>
                        <div className="text-xs text-gray-500 mb-1">VOITURE</div>
                        <div className="font-semibold text-white">{reservation.voiture}</div>
                      </div>
                      <div>
                        <div className="text-xs text-gray-500 mb-1">AGENCE</div>
                        <div className="text-white text-sm">{reservation.agence}</div>
                      </div>
                      <div>
                        <div className="text-xs text-gray-500 mb-1">DATES</div>
                        <div className="text-white text-sm flex items-center space-x-1">
                          <Calendar size={14} className="text-amber-500" />
                          <span>{reservation.debut} → {reservation.fin}</span>
                        </div>
                      </div>
                      <div className="flex items-end justify-between">
                        <div>
                          <div className="text-xs text-gray-500 mb-1">PRIX</div>
                          <div className="text-amber-500 font-semibold text-lg">{reservation.prix}</div>
                        </div>
                        <div className={`text-xs font-semibold px-3 py-1 rounded-full ${
                          reservation.statut === 'Confirmée'
                            ? 'bg-green-500/20 text-green-400'
                            : 'bg-yellow-500/20 text-yellow-400'
                        }`}>
                          {reservation.statut}
                        </div>
                      </div>
                    </div>
                    <div className="border-t border-gray-800 pt-4 flex gap-3">
                      <button className="text-sm text-amber-500 hover:text-amber-400 transition">Voir détails</button>
                      <button className="text-sm text-gray-400 hover:text-red-400 transition">Annuler</button>
                    </div>
                  </div>
                ))
              ) : (
                <div className="bg-gradient-to-br from-gray-900 to-gray-950 border border-amber-500/10 rounded-xl p-12 text-center">
                  <p className="text-gray-400 mb-4">Vous n'avez pas encore de réservation</p>
                  <button
                    onClick={() => router.push('/')}
                    className="inline-block bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-black font-semibold px-6 py-2 rounded-lg transition"
                  >
                    Faire une recherche
                  </button>
                </div>
              )}
            </div>

            <h3 className="text-xl font-light mb-4">Historique</h3>
            <div className="space-y-3">
              {historique.map((item) => (
                <div key={item.id} className="bg-gradient-to-br from-gray-900 to-gray-950 border border-gray-800/50 rounded-lg p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-semibold text-white">{item.voiture} · {item.ville}</h4>
                      <p className="text-gray-400 text-sm">{item.debut} → {item.fin} · {item.prix}</p>
                    </div>
                    <button className="text-amber-500 hover:text-amber-400 text-sm">Laisser un avis</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* FAVORIS */}
        {activeSection === 'favoris' && (
          <div>
            <h2 className="text-2xl font-light mb-6">Mes favoris</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {favoris.map((fav) => (
                <div
                  key={fav.id}
                  className="bg-gradient-to-br from-gray-900 to-gray-950 border border-amber-500/10 hover:border-amber-500/30 rounded-xl p-6 transition"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-semibold text-white mb-2">{fav.ville}</h3>
                      <p className="text-gray-400 text-sm">{fav.agence}</p>
                    </div>
                    <Heart size={24} className="text-amber-500 fill-current" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* FIDÉLITÉ */}
        {activeSection === 'fidelite' && (
          <div>
            <h2 className="text-2xl font-light mb-6">Mon programme de fidélité</h2>
            
            <div className="bg-gradient-to-br from-amber-600/20 to-amber-500/10 border border-amber-500/30 rounded-xl p-8 mb-8">
              <div className="text-center">
                <div className="text-5xl font-bold text-amber-500 mb-2">{points.total}</div>
                <p className="text-gray-400 mb-6">Points accumulés</p>
                
                <div className="mb-6">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-white font-semibold">Niveau {points.niveau}</span>
                    <span className="text-gray-400 text-sm">{points.progressionNiveau}% vers Genius</span>
                  </div>
                  <div className="w-full bg-gray-800 rounded-full h-2">
                    <div
                      className="bg-gradient-to-r from-amber-600 to-amber-500 h-2 rounded-full transition"
                      style={{ width: `${points.progressionNiveau}%` }}
                    ></div>
                  </div>
                </div>

                <div className="bg-gray-900/50 rounded-lg p-4 text-sm text-gray-300">
                  <p>Gagnez 1 point par DH dépensé</p>
                  <p className="text-amber-400">Accumulez 5000 points pour débloquer Genius</p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-gradient-to-br from-gray-900 to-gray-950 border border-amber-500/10 rounded-lg p-6 text-center">
                <Gift className="text-amber-500 mx-auto mb-3" size={32} />
                <h3 className="font-semibold text-white mb-2">Réductions</h3>
                <p className="text-gray-400 text-sm">Jusqu'à 15% de réduction</p>
              </div>
              <div className="bg-gradient-to-br from-gray-900 to-gray-950 border border-amber-500/10 rounded-lg p-6 text-center">
                <Star className="text-amber-500 mx-auto mb-3" size={32} />
                <h3 className="font-semibold text-white mb-2">Priorité</h3>
                <p className="text-gray-400 text-sm">Accès prioritaire aux nouveautés</p>
              </div>
              <div className="bg-gradient-to-br from-gray-900 to-gray-950 border border-amber-500/10 rounded-lg p-6 text-center">
                <Heart className="text-amber-500 mx-auto mb-3" size={32} />
                <h3 className="font-semibold text-white mb-2">Avantages VIP</h3>
                <p className="text-gray-400 text-sm">Support client prioritaire</p>
              </div>
            </div>
          </div>
        )}

        {/* AVIS */}
        {activeSection === 'avis' && (
          <div>
            <h2 className="text-2xl font-light mb-6">Mes avis</h2>
            <div className="space-y-4">
              {avis.length > 0 ? (
                avis.map((item) => (
                  <div key={item.id} className="bg-gradient-to-br from-gray-900 to-gray-950 border border-amber-500/10 rounded-lg p-6">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h3 className="font-semibold text-white">{item.agence}</h3>
                        <p className="text-gray-400 text-sm">{item.date}</p>
                      </div>
                      <div className="flex items-center space-x-1">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            size={16}
                            className={i < item.note ? 'text-amber-500 fill-current' : 'text-gray-600'}
                          />
                        ))}
                      </div>
                    </div>
                    <p className="text-gray-300">{item.texte}</p>
                  </div>
                ))
              ) : (
                <div className="text-center py-12">
                  <p className="text-gray-400">Aucun avis pour le moment</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* SUPPORT */}
        {activeSection === 'support' && (
          <div>
            <h2 className="text-2xl font-light mb-6">Centre d'aide</h2>
            
            <div className="space-y-4">
              <button className="w-full bg-gradient-to-br from-gray-900 to-gray-950 border border-amber-500/10 hover:border-amber-500/30 rounded-lg p-6 transition text-left">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 rounded-lg bg-amber-500/20 flex items-center justify-center">
                      <HelpCircle size={24} className="text-amber-500" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-white">Contactez le support</h3>
                      <p className="text-gray-400 text-sm">Réponse en moins de 24h</p>
                    </div>
                  </div>
                  <ChevronRight size={20} className="text-gray-400" />
                </div>
              </button>

              <button className="w-full bg-gradient-to-br from-gray-900 to-gray-950 border border-amber-500/10 hover:border-amber-500/30 rounded-lg p-6 transition text-left">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 rounded-lg bg-amber-500/20 flex items-center justify-center">
                      <MessageSquare size={24} className="text-amber-500" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-white">Chat en direct</h3>
                      <p className="text-gray-400 text-sm">Disponible 24h/24</p>
                    </div>
                  </div>
                  <ChevronRight size={20} className="text-gray-400" />
                </div>
              </button>

              <button className="w-full bg-gradient-to-br from-gray-900 to-gray-950 border border-amber-500/10 hover:border-amber-500/30 rounded-lg p-6 transition text-left">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 rounded-lg bg-amber-500/20 flex items-center justify-center">
                      <MapPin size={24} className="text-amber-500" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-white">FAQ</h3>
                      <p className="text-gray-400 text-sm">Réponses aux questions fréquentes</p>
                    </div>
                  </div>
                  <ChevronRight size={20} className="text-gray-400" />
                </div>
              </button>
            </div>
          </div>
        )}

        {/* PROFIL */}
        {activeSection === 'profil' && (
          <div>
            <h2 className="text-2xl font-light mb-6">Mon profil</h2>
            
            <div className="bg-gradient-to-br from-gray-900 to-gray-950 border border-amber-500/10 rounded-xl p-8 mb-8">
              <div className="flex items-center space-x-6 mb-8">
                <div className="w-20 h-20 rounded-full bg-amber-500 flex items-center justify-center text-white text-3xl font-bold">
                  {userProfile.avatar}
                </div>
                <button className="flex items-center space-x-2 text-amber-500 hover:text-amber-400 transition">
                  <Camera size={20} />
                  <span>Changer la photo</span>
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm text-gray-400 mb-2">Nom complet</label>
                  <input
                    type="text"
                    value={userProfile.nom}
                    onChange={(e) => setUserProfile({...userProfile, nom: e.target.value})}
                    className="w-full bg-gray-800/50 border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-amber-500 transition"
                  />
                </div>

                <div>
                  <label className="block text-sm text-gray-400 mb-2">Email</label>
                  <input
                    type="email"
                    value={userProfile.email}
                    onChange={(e) => setUserProfile({...userProfile, email: e.target.value})}
                    className="w-full bg-gray-800/50 border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-amber-500 transition"
                  />
                </div>

                <div>
                  <label className="block text-sm text-gray-400 mb-2">Téléphone</label>
                  <input
                    type="tel"
                    value={userProfile.telephone}
                    onChange={(e) => setUserProfile({...userProfile, telephone: e.target.value})}
                    className="w-full bg-gray-800/50 border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-amber-500 transition"
                  />
                </div>

                <button className="w-full bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-black font-semibold py-3 rounded-lg transition mt-6">
                  Enregistrer les modifications
                </button>
              </div>
            </div>

            <h3 className="text-xl font-light mb-4">Adresses sauvegardées</h3>
            <div className="space-y-3 mb-8">
              {adressesSauvegardees.map((adresse) => (
                <div key={adresse.id} className="bg-gradient-to-br from-gray-900 to-gray-950 border border-amber-500/10 rounded-lg p-4 flex items-center justify-between">
                  <div>
                    <h4 className="font-semibold text-white">{adresse.nom}</h4>
                    <p className="text-gray-400 text-sm">{adresse.adresse}</p>
                  </div>
                  <button className="text-gray-400 hover:text-red-400 transition">✕</button>
                </div>
              ))}
              <button className="w-full border border-dashed border-amber-500/30 hover:border-amber-500/50 rounded-lg p-4 text-amber-500 hover:text-amber-400 transition">
                + Ajouter une adresse
              </button>
            </div>
          </div>
        )}

        {/* COMPTE */}
        {activeSection === 'compte' && (
          <div>
            <h2 className="text-2xl font-light mb-6">Mon compte</h2>
            
            {/* Paiement */}
            <div className="mb-8">
              <h3 className="text-xl font-semibold mb-4 text-amber-500">Paiement</h3>
              <div className="space-y-3">
                <button className="w-full bg-gradient-to-br from-gray-900 to-gray-950 border border-amber-500/10 hover:border-amber-500/30 rounded-lg p-4 transition flex items-center justify-between">
                  <div className="flex items-center space-x-3 text-left">
                    <div className="w-10 h-10 rounded-lg bg-amber-500/20 flex items-center justify-center">
                      <Gift size={20} className="text-amber-500" />
                    </div>
                    <div>
                      <div className="font-semibold text-white">Récompenses et Portefeuille</div>
                      <div className="text-gray-400 text-sm">Gérez vos points</div>
                    </div>
                  </div>
                  <ChevronRight size={20} className="text-gray-400" />
                </button>

                <button className="w-full bg-gradient-to-br from-gray-900 to-gray-950 border border-amber-500/10 hover:border-amber-500/30 rounded-lg p-4 transition flex items-center justify-between">
                  <div className="flex items-center space-x-3 text-left">
                    <div className="w-10 h-10 rounded-lg bg-amber-500/20 flex items-center justify-center">
                      <Settings size={20} className="text-amber-500" />
                    </div>
                    <div>
                      <div className="font-semibold text-white">Moyens de paiement</div>
                      <div className="text-gray-400 text-sm">Ajoutez ou modifiez vos cartes</div>
                    </div>
                  </div>
                  <ChevronRight size={20} className="text-gray-400" />
                </button>

                <button className="w-full bg-gradient-to-br from-gray-900 to-gray-950 border border-amber-500/10 hover:border-amber-500/30 rounded-lg p-4 transition flex items-center justify-between">
                  <div className="flex items-center space-x-3 text-left">
                    <div className="w-10 h-10 rounded-lg bg-amber-500/20 flex items-center justify-center">
                      <MapPin size={20} className="text-amber-500" />
                    </div>
                    <div>
                      <div className="font-semibold text-white">Transactions</div>
                      <div className="text-gray-400 text-sm">Consultez votre historique</div>
                    </div>
                  </div>
                  <ChevronRight size={20} className="text-gray-400" />
                </button>
              </div>
            </div>

            {/* Gestion Compte */}
            <div className="mb-8">
              <h3 className="text-xl font-semibold mb-4 text-amber-500">Gestion du compte</h3>
              <div className="space-y-3">
                <button className="w-full bg-gradient-to-br from-gray-900 to-gray-950 border border-amber-500/10 hover:border-amber-500/30 rounded-lg p-4 transition flex items-center justify-between">
                  <div className="flex items-center space-x-3 text-left">
                    <div className="w-10 h-10 rounded-lg bg-amber-500/20 flex items-center justify-center">
                      <User size={20} className="text-amber-500" />
                    </div>
                    <div>
                      <div className="font-semibold text-white">Informations personnelles</div>
                      <div className="text-gray-400 text-sm">Modifiez vos données</div>
                    </div>
                  </div>
                  <ChevronRight size={20} className="text-gray-400" />
                </button>

                <button className="w-full bg-gradient-to-br from-gray-900 to-gray-950 border border-amber-500/10 hover:border-amber-500/30 rounded-lg p-4 transition flex items-center justify-between">
                  <div className="flex items-center space-x-3 text-left">
                    <div className="w-10 h-10 rounded-lg bg-amber-500/20 flex items-center justify-center">
                      <Lock size={20} className="text-amber-500" />
                    </div>
                    <div>
                      <div className="font-semibold text-white">Paramètres de sécurité</div>
                      <div className="text-gray-400 text-sm">Mot de passe et authentification</div>
                    </div>
                  </div>
                  <ChevronRight size={20} className="text-gray-400" />
                </button>

                <button className="w-full bg-gradient-to-br from-gray-900 to-gray-950 border border-amber-500/10 hover:border-amber-500/30 rounded-lg p-4 transition flex items-center justify-between">
                  <div className="flex items-center space-x-3 text-left">
                    <div className="w-10 h-10 rounded-lg bg-amber-500/20 flex items-center justify-center">
                      <Users size={20} className="text-amber-500" />
                    </div>
                    <div>
                      <div className="font-semibold text-white">Autres voyageurs</div>
                      <div className="text-gray-400 text-sm">Gérez les profils familiaux</div>
                    </div>
                  </div>
                  <ChevronRight size={20} className="text-gray-400" />
                </button>
              </div>
            </div>

            {/* Préférences */}
            <div className="mb-8">
              <h3 className="text-xl font-semibold mb-4 text-amber-500">Préférences</h3>
              <div className="space-y-3">
                <button className="w-full bg-gradient-to-br from-gray-900 to-gray-950 border border-amber-500/10 hover:border-amber-500/30 rounded-lg p-4 transition flex items-center justify-between">
                  <div className="flex items-center space-x-3 text-left">
                    <div className="w-10 h-10 rounded-lg bg-amber-500/20 flex items-center justify-center">
                      <Palette size={20} className="text-amber-500" />
                    </div>
                    <div>
                      <div className="font-semibold text-white">Paramètres de l'appareil</div>
                      <div className="text-gray-400 text-sm">Thème et affichage</div>
                    </div>
                  </div>
                  <ChevronRight size={20} className="text-gray-400" />
                </button>

                <button className="w-full bg-gradient-to-br from-gray-900 to-gray-950 border border-amber-500/10 hover:border-amber-500/30 rounded-lg p-4 transition flex items-center justify-between">
                  <div className="flex items-center space-x-3 text-left">
                    <div className="w-10 h-10 rounded-lg bg-amber-500/20 flex items-center justify-center">
                      <Share2 size={20} className="text-amber-500" />
                    </div>
                    <div>
                      <div className="font-semibold text-white">Paramètres d'accessibilité</div>
                      <div className="text-gray-400 text-sm">Taille et contraste</div>
                    </div>
                  </div>
                  <ChevronRight size={20} className="text-gray-400" />
                </button>

                <button className="w-full bg-gradient-to-br from-gray-900 to-gray-950 border border-amber-500/10 hover:border-amber-500/30 rounded-lg p-4 transition flex items-center justify-between">
                  <div className="flex items-center space-x-3 text-left">
                    <div className="w-10 h-10 rounded-lg bg-amber-500/20 flex items-center justify-center">
                      <Bell size={20} className="text-amber-500" />
                    </div>
                    <div>
                      <div className="font-semibold text-white">Notifications</div>
                      <div className="text-gray-400 text-sm">Emails et alertes</div>
                    </div>
                  </div>
                  <ChevronRight size={20} className="text-gray-400" />
                </button>
              </div>
            </div>

            {/* Logout */}
            <button
              onClick={() => router.push('/')}
              className="w-full bg-red-500/10 border border-red-500/30 hover:border-red-500/50 text-red-400 hover:text-red-300 font-semibold py-3 rounded-lg transition"
            >
              Déconnexion
            </button>
          </div>
        )}
      </div>

      {/* Mobile Navigation Bottom */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-gradient-to-t from-slate-950 to-slate-900 border-t border-amber-500/10 px-2 py-2">
        <div className="flex justify-around items-center text-xs">
          <button
            onClick={() => router.push('/')}
            className={`flex flex-col items-center space-y-1 py-2 px-3 rounded transition ${
              activeSection === 'search' ? 'text-amber-500' : 'text-gray-400'
            }`}
          >
            <Search size={20} />
            <span className="text-xs">Chercher</span>
          </button>

          <button
            onClick={() => setActiveSection('favoris')}
            className={`flex flex-col items-center space-y-1 py-2 px-3 rounded transition ${
              activeSection === 'favoris' ? 'text-amber-500' : 'text-gray-400'
            }`}
          >
            <Heart size={20} />
            <span className="text-xs">Favoris</span>
          </button>

          <button
            onClick={() => setActiveSection('reservations')}
            className={`flex flex-col items-center space-y-1 py-2 px-3 rounded transition ${
              activeSection === 'reservations' ? 'text-amber-500' : 'text-gray-400'
            }`}
          >
            <MapPin size={20} />
            <span className="text-xs">Réservations</span>
          </button>

          <button
            onClick={() => setActiveSection('profil')}
            className={`flex flex-col items-center space-y-1 py-2 px-3 rounded transition ${
              activeSection === 'profil' ? 'text-amber-500' : 'text-gray-400'
            }`}
          >
            <User size={20} />
            <span className="text-xs">Profil</span>
          </button>

          <button
            onClick={() => setActiveSection('compte')}
            className={`flex flex-col items-center space-y-1 py-2 px-3 rounded transition ${
              activeSection === 'compte' ? 'text-amber-500 bg-amber-500/10' : 'text-gray-400'
            }`}
          >
            <Settings size={20} />
            <span className="text-xs">Plus</span>
          </button>
        </div>
      </nav>
    </div>
  );
}