'use client';

import { MapPin, Clock, Shield, Zap, ArrowRight, Star, MessageCircle, ChevronDown, Menu, X } from 'lucide-react';
import { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';

export default function HomePage() {
  const router = useRouter();
  const [expandedFaq, setExpandedFaq] = useState<number | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  
  // États du formulaire de recherche
  const [searchCity, setSearchCity] = useState<string>('');
  const [searchPickup, setSearchPickup] = useState<string>('');
  const [searchReturn, setSearchReturn] = useState<string>('');

  // Refs pour scroll
  const heroRef = useRef<HTMLDivElement>(null);
  const howItWorksRef = useRef<HTMLDivElement>(null);
  const testimonialsRef = useRef<HTMLDivElement>(null);
  const faqRef = useRef<HTMLDivElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);

  // Fonction de recherche
  const handleSearch = () => {
    if (!searchCity || !searchPickup || !searchReturn) {
      alert('Veuillez remplir tous les champs');
      return;
    }
    
    // Rediriger vers /recherche avec les paramètres
    const params = new URLSearchParams({
      city: searchCity,
      pickup: searchPickup,
      return: searchReturn,
    });
    
    router.push(`/recherche?${params.toString()}`);
  };

  // Fonctions de scroll
  const scrollToSection = (ref: React.RefObject<HTMLDivElement>) => {
    ref.current?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 text-white">
      {/* Navigation */}
      <nav className="fixed top-0 w-full z-50 bg-slate-950/80 backdrop-blur-md border-b border-amber-500/10">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <button 
            onClick={() => scrollToSection(heroRef)}
            className="text-2xl font-light text-amber-500 hover:text-amber-400 transition cursor-pointer"
          >
            Twiza Mobility
          </button>
          <div className="hidden md:flex items-center space-x-8 text-sm">
            <button 
              onClick={() => scrollToSection(heroRef)}
              className="text-gray-400 hover:text-amber-500 transition"
            >
              Accueil
            </button>
            <button 
              onClick={() => scrollToSection(howItWorksRef)}
              className="text-gray-400 hover:text-amber-500 transition"
            >
              Comment ça marche
            </button>
            <button 
              onClick={() => scrollToSection(testimonialsRef)}
              className="text-gray-400 hover:text-amber-500 transition"
            >
              Avis
            </button>
            <button 
              onClick={() => router.push('/prestige')}
              className="text-gray-400 hover:text-amber-500 transition"
            >
              Prestige
            </button>
            <button 
              onClick={() => router.push('/carte-cadeau')}
              className="text-gray-400 hover:text-amber-500 transition"
            >
              Carte cadeau
            </button>
            <button 
              onClick={() => router.push('/carriere')}
              className="text-gray-400 hover:text-amber-500 transition"
            >
              Carri&egrave;re
            </button>
            <button 
              onClick={() => router.push('/aide')}
              className="text-gray-400 hover:text-amber-500 transition"
            >
              Aide
            </button>
            <button 
              onClick={() => router.push('/agence/connexion')}
              className="border border-amber-500/40 text-amber-500 hover:bg-amber-500/10 font-semibold px-5 py-2 rounded-lg transition"
            >
              Devenir partenaire
            </button>
            <button 
              onClick={() => router.push('/client/connexion')}
              className="bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-black font-semibold px-6 py-2 rounded-lg transition"
            >
              Connexion
            </button>
          </div>

          <button
            onClick={() => setMobileMenuOpen((o) => !o)}
            className="md:hidden text-amber-500"
          >
            {mobileMenuOpen ? <X size={28} /> : <Menu size={28} />}
          </button>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden bg-slate-950 border-t border-amber-500/10 px-6 py-4 flex flex-col space-y-4 text-sm">
            <button
              onClick={() => { scrollToSection(heroRef); setMobileMenuOpen(false); }}
              className="text-left text-gray-400 hover:text-amber-500 transition"
            >
              Accueil
            </button>
            <button
              onClick={() => { scrollToSection(howItWorksRef); setMobileMenuOpen(false); }}
              className="text-left text-gray-400 hover:text-amber-500 transition"
            >
              Comment &ccedil;a marche
            </button>
            <button
              onClick={() => { scrollToSection(testimonialsRef); setMobileMenuOpen(false); }}
              className="text-left text-gray-400 hover:text-amber-500 transition"
            >
              Avis
            </button>
            <button
              onClick={() => router.push('/prestige')}
              className="text-left text-gray-400 hover:text-amber-500 transition"
            >
              Prestige
            </button>
            <button
              onClick={() => router.push('/carte-cadeau')}
              className="text-left text-gray-400 hover:text-amber-500 transition"
            >
              Carte cadeau
            </button>
            <button
              onClick={() => router.push('/carriere')}
              className="text-left text-gray-400 hover:text-amber-500 transition"
            >
              Carri&egrave;re
            </button>
            <button
              onClick={() => router.push('/aide')}
              className="text-left text-gray-400 hover:text-amber-500 transition"
            >
              Aide
            </button>
            <div className="pt-2 border-t border-amber-500/10 flex flex-col space-y-3">
              <button
                onClick={() => router.push('/agence/connexion')}
                className="border border-amber-500/40 text-amber-500 hover:bg-amber-500/10 font-semibold px-5 py-2.5 rounded-lg transition text-center"
              >
                Devenir partenaire
              </button>
              <button
                onClick={() => router.push('/client/connexion')}
                className="bg-gradient-to-r from-amber-600 to-amber-500 text-black font-semibold px-6 py-2.5 rounded-lg transition text-center"
              >
                Connexion
              </button>
            </div>
          </div>
        )}
      </nav>

      {/* Hero Section */}
      <section ref={heroRef} className="pt-32 pb-20 px-6 relative overflow-hidden">
        <div className="absolute top-20 right-0 w-96 h-96 bg-amber-500/5 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-amber-500/5 rounded-full blur-3xl"></div>

        <div className="max-w-6xl mx-auto relative z-10">
          <div className="text-center mb-12">
            <span className="inline-block text-sm font-light text-amber-500 bg-amber-500/10 px-4 py-2 rounded-full border border-amber-500/20 mb-6">
              Réseau Twiza — agences indépendantes vérifiées
            </span>
            <h2 className="text-6xl md:text-7xl font-light text-white mb-6 leading-tight">
              Trouvez votre voiture,<br />
              <span className="text-amber-500">partout au Maroc.</span>
            </h2>
            <p className="text-xl text-gray-400 max-w-2xl mx-auto mb-12">
              Comparez les meilleurs tarifs auprès de nos agences partenaires. Réservez en quelques minutes et roulez l'esprit tranquille.
            </p>
          </div>

          {/* Search Form */}
          <div className="bg-gradient-to-br from-gray-900 to-gray-950 border border-amber-500/20 rounded-2xl p-8 max-w-4xl mx-auto mb-16 shadow-2xl">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
              <div>
                <label className="block text-sm text-amber-500 mb-3">VILLE</label>
                <select 
                  value={searchCity}
                  onChange={(e) => setSearchCity(e.target.value)}
                  className="w-full bg-gray-800/50 border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-amber-500 transition"
                >
                  <option value="">Choisir une ville</option>
                  <option value="rabat">Rabat</option>
                  <option value="casablanca">Casablanca</option>
                  <option value="marrakech">Marrakech</option>
                  <option value="fes">Fes</option>
                  <option value="agadir">Agadir</option>
                  <option value="tangier">Tangier</option>
                  <option value="meknes">Meknes</option>
                  <option value="kenitra">Kenitra</option>
                </select>
              </div>
              <div>
                <label className="block text-sm text-amber-500 mb-3">RÉCUPÉRATION</label>
                <input 
                  type="datetime-local" 
                  value={searchPickup}
                  onChange={(e) => setSearchPickup(e.target.value)}
                  className="w-full bg-gray-800/50 border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-amber-500 transition"
                />
              </div>
              <div>
                <label className="block text-sm text-amber-500 mb-3">RETOUR</label>
                <input 
                  type="datetime-local" 
                  value={searchReturn}
                  onChange={(e) => setSearchReturn(e.target.value)}
                  className="w-full bg-gray-800/50 border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-amber-500 transition"
                />
              </div>
            </div>
            <button 
              onClick={handleSearch}
              className="w-full bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-black font-semibold py-4 rounded-lg transition shadow-lg"
            >
              Comparer les offres
            </button>
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-3xl mx-auto">
            <div className="text-center">
              <div className="text-3xl font-light text-amber-500 mb-2">24+</div>
              <div className="text-sm text-gray-400">Agences partenaires</div>
            </div>
            <div className="text-center border-l border-r border-gray-700">
              <div className="text-3xl font-light text-amber-500 mb-2">1000+</div>
              <div className="text-sm text-gray-400">Réservations réussies</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-light text-amber-500 mb-2">4.6★</div>
              <div className="text-sm text-gray-400">Satisfaction clients</div>
            </div>
          </div>
        </div>
      </section>

      {/* Catégories de Voitures */}
      <section className="py-20 px-6 bg-gray-900/50">
        <div className="max-w-6xl mx-auto">
          <h3 className="text-4xl font-light text-center mb-16">
            Trouvez le type de voiture <span className="text-amber-500">qui vous convient</span>
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {[
              { type: 'Économique', img: '🚗', desc: 'Dacia, Peugeot' },
              { type: 'SUV', img: '🚙', desc: 'Toyota, Hyundai' },
              { type: 'Berline', img: '🚘', desc: 'Mercedes, BMW' },
              { type: 'Luxe', img: '💎', desc: 'Porsche, Audi' },
            ].map((cat, idx) => (
              <div key={idx} className="bg-gradient-to-br from-gray-800 to-gray-900 border border-amber-500/10 hover:border-amber-500/50 rounded-xl p-8 text-center transition cursor-pointer hover:bg-gray-800">
                <div className="text-6xl mb-4">{cat.img}</div>
                <h4 className="text-lg font-semibold mb-2">{cat.type}</h4>
                <p className="text-gray-400 text-sm">{cat.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-6">
        <div className="max-w-6xl mx-auto">
          <h3 className="text-4xl font-light text-center mb-16">
            Pourquoi choisir <span className="text-amber-500">Twiza Mobility</span> ?
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              {
                icon: MapPin,
                title: 'Partout au Maroc',
                desc: 'Comparez les agences dans les principales villes du pays'
              },
              {
                icon: Clock,
                title: 'Réservation en 2 min',
                desc: 'Processus simple et rapide directement depuis votre téléphone'
              },
              {
                icon: Shield,
                title: 'Agences vérifiées',
                desc: 'Tous nos partenaires sont certifiés et assurés'
              },
              {
                icon: Zap,
                title: 'Meilleurs prix',
                desc: 'Comparez et trouvez les meilleures offres en temps réel'
              }
            ].map((feature, idx) => {
              const Icon = feature.icon;
              return (
                <div key={idx} className="group">
                  <div className="bg-gradient-to-br from-gray-800 to-gray-900 border border-amber-500/10 group-hover:border-amber-500/50 rounded-xl p-8 transition h-full">
                    <div className="text-amber-500 mb-4 group-hover:scale-110 transition">
                      <Icon size={32} />
                    </div>
                    <h4 className="text-lg font-semibold mb-2">{feature.title}</h4>
                    <p className="text-gray-400 text-sm">{feature.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Villes Couvertes */}
      <section className="py-20 px-6 bg-gray-900/50">
        <div className="max-w-6xl mx-auto">
          <h3 className="text-4xl font-light text-center mb-16">
            Villes <span className="text-amber-500">couvertes</span>
          </h3>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {['Rabat', 'Casablanca', 'Marrakech', 'Fes', 'Agadir', 'Tangier', 'Meknes', 'Kenitra'].map((ville, idx) => (
              <div key={idx} className="bg-gradient-to-br from-gray-800 to-gray-900 border border-amber-500/10 rounded-lg p-4 text-center hover:border-amber-500/50 transition cursor-pointer">
                <div className="text-amber-500 mb-2"><MapPin size={24} className="mx-auto" /></div>
                <div className="font-light">{ville}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section ref={howItWorksRef} className="py-20 px-6">
        <div className="max-w-6xl mx-auto">
          <h3 className="text-4xl font-light text-center mb-16">
            Comment ça <span className="text-amber-500">marche</span>
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            {[
              {
                step: '1',
                title: 'Cherchez',
                desc: 'Entrez votre ville et vos dates'
              },
              {
                step: '2',
                title: 'Comparez',
                desc: 'Consultez les tarifs de toutes les agences'
              },
              {
                step: '3',
                title: 'Réservez',
                desc: 'Confirmez votre réservation directement en ligne'
              },
              {
                step: '4',
                title: 'Profitez',
                desc: 'Retirez votre voiture à la date prévue'
              }
            ].map((step, idx) => (
              <div key={idx} className="relative">
                <div className="bg-gradient-to-br from-gray-800 to-gray-900 border border-amber-500/20 rounded-xl p-8 text-center">
                  <div className="text-4xl font-light text-amber-500 mb-4">{step.step}</div>
                  <h4 className="text-lg font-semibold mb-2">{step.title}</h4>
                  <p className="text-gray-400 text-sm">{step.desc}</p>
                </div>
                {idx < 3 && (
                  <div className="hidden md:block absolute top-1/2 -right-4 text-amber-500">
                    <ArrowRight size={24} />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Avis Clients */}
      <section ref={testimonialsRef} className="py-20 px-6 bg-gray-900/50">
        <div className="max-w-6xl mx-auto">
          <h3 className="text-4xl font-light text-center mb-16">
            Ce que disent nos <span className="text-amber-500">clients</span>
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                name: 'Mohammed Alaoui',
                city: 'Rabat',
                rating: 5,
                text: 'Service impeccable, voiture propre et en excellent état. Twiza rend la location tellement facile !'
              },
              {
                name: 'Fatima Bennani',
                city: 'Casablanca',
                rating: 5,
                text: 'Les meilleurs tarifs que j\'ai trouvés. Le comparateur est transparent et très facile à utiliser.'
              },
              {
                name: 'Karim Safi',
                city: 'Marrakech',
                rating: 4,
                text: 'Excellente plateforme ! Les agences partenaires sont professionnelles et réactives. Recommandé !'
              }
            ].map((testimonial, idx) => (
              <div key={idx} className="bg-gradient-to-br from-gray-800 to-gray-900 border border-amber-500/10 rounded-xl p-8">
                <div className="flex items-center mb-4">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <Star key={i} size={16} className="text-amber-500 fill-amber-500" />
                  ))}
                </div>
                <p className="text-gray-300 mb-6 italic">"{testimonial.text}"</p>
                <div>
                  <div className="font-semibold">{testimonial.name}</div>
                  <div className="text-sm text-gray-400">{testimonial.city}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Comparatif */}
      <section className="py-20 px-6">
        <div className="max-w-6xl mx-auto">
          <h3 className="text-4xl font-light text-center mb-16">
            Pourquoi Twiza plutôt que les <span className="text-amber-500">autres</span> ?
          </h3>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-700">
                  <th className="text-left py-4 px-4 font-light">Feature</th>
                  <th className="text-center py-4 px-4 font-light">Twiza</th>
                  <th className="text-center py-4 px-4 font-light">Appels directs</th>
                  <th className="text-center py-4 px-4 font-light">Google</th>
                </tr>
              </thead>
              <tbody>
                {[
                  { feature: 'Comparaison agences', twiza: true, appels: false, google: false },
                  { feature: 'Tarifs en temps réel', twiza: true, appels: false, google: false },
                  { feature: 'Réservation en ligne', twiza: true, appels: false, google: true },
                  { feature: 'Pas de frais cachés', twiza: true, appels: false, google: false },
                  { feature: 'Une seule plateforme', twiza: true, appels: false, google: false },
                ].map((row, idx) => (
                  <tr key={idx} className="border-b border-gray-800 hover:bg-gray-800/30">
                    <td className="py-4 px-4">{row.feature}</td>
                    <td className="text-center py-4 px-4 text-amber-500">{row.twiza ? '✓' : '✗'}</td>
                    <td className="text-center py-4 px-4 text-gray-500">{row.appels ? '✓' : '✗'}</td>
                    <td className="text-center py-4 px-4 text-gray-500">{row.google ? '✓' : '✗'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Applications Mobiles */}
      <section className="py-20 px-6 bg-gray-900/50">
        <div className="max-w-4xl mx-auto text-center">
          <h3 className="text-4xl font-light mb-6">
            Réservez depuis votre <span className="text-amber-500">téléphone</span>
          </h3>
          <p className="text-gray-400 mb-12">Téléchargez l'app Twiza et comparez les agences où que vous soyez</p>

          <div className="flex flex-col md:flex-row gap-6 justify-center">
            <button className="bg-black border border-gray-700 hover:border-amber-500/50 px-8 py-4 rounded-lg flex items-center justify-center space-x-3 transition">
              <div className="text-2xl">🍎</div>
              <div className="text-left">
                <div className="text-xs text-gray-400">Télécharger sur</div>
                <div className="font-semibold">App Store</div>
              </div>
            </button>

            <button className="bg-black border border-gray-700 hover:border-amber-500/50 px-8 py-4 rounded-lg flex items-center justify-center space-x-3 transition">
              <div className="text-2xl">🤖</div>
              <div className="text-left">
                <div className="text-xs text-gray-400">Télécharger sur</div>
                <div className="font-semibold">Google Play</div>
              </div>
            </button>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section ref={faqRef} className="py-20 px-6">
        <div className="max-w-3xl mx-auto">
          <h3 className="text-4xl font-light text-center mb-16">
            Questions <span className="text-amber-500">fréquentes</span>
          </h3>

          <div className="space-y-4">
            {[
              {
                q: 'Comment fonctionne Twiza ?',
                a: 'Twiza est un comparateur qui vous permet de consulter les tarifs de plusieurs agences partenaires en un seul endroit. Les assurances et conditions sont gérées directement par chaque agence.'
              },
              {
                q: 'Puis-je modifier ou annuler ma réservation ?',
                a: 'Les conditions d\'annulation dépendent de l\'agence choisie. Consultez les conditions spécifiques lors de votre réservation.'
              },
              {
                q: 'Comment payer ma réservation ?',
                a: 'Les moyens de paiement acceptés dépendent de l\'agence. La plupart acceptent les cartes bancaires et virements.'
              },
              {
                q: 'Y a-t-il des frais cachés ?',
                a: 'Non. Twiza ne facture rien aux clients. Les tarifs affichés par les agences sont transparents et complets.'
              },
              {
                q: 'Quel est l\'âge minimum pour louer ?',
                a: 'L\'âge minimum est généralement 21 ans, avec une licence valide depuis au moins 2 ans. Les conditions peuvent varier selon l\'agence.'
              },
            ].map((item, idx) => (
              <div key={idx} className="bg-gradient-to-br from-gray-800 to-gray-900 border border-amber-500/10 rounded-lg overflow-hidden">
                <button
                  onClick={() => setExpandedFaq(expandedFaq === idx ? null : idx)}
                  className="w-full flex items-center justify-between p-6 hover:bg-amber-500/5 transition"
                >
                  <span className="font-semibold text-left">{item.q}</span>
                  <ChevronDown size={20} className={`transition ${expandedFaq === idx ? 'rotate-180' : ''}`} />
                </button>
                {expandedFaq === idx && (
                  <div className="px-6 pb-6 text-gray-400 border-t border-gray-700 pt-6">
                    {item.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section ref={ctaRef} className="py-20 px-6 bg-gray-900/50">
        <div className="max-w-4xl mx-auto text-center">
          <h3 className="text-4xl font-light mb-6">
            Prêt à <span className="text-amber-500">comparer</span> ?
          </h3>
          <p className="text-xl text-gray-400 mb-12">
            Trouvez les meilleures offres de location de voitures au Maroc.
          </p>
          <button 
            onClick={() => scrollToSection(heroRef)}
            className="bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-black font-semibold py-4 px-12 rounded-lg transition shadow-lg text-lg"
          >
            Commencer maintenant
          </button>
        </div>
      </section>

      {/* Chat Widget */}
      <div className="fixed bottom-8 right-8 z-40">
        <button className="bg-amber-500 hover:bg-amber-400 text-black font-semibold rounded-full p-4 shadow-lg flex items-center space-x-3 group transition">
          <MessageCircle size={24} />
          <span className="hidden group-hover:inline">Besoin d'aide ?</span>
        </button>
      </div>

      {/* Footer */}
      <footer className="bg-gray-950 border-t border-amber-900/30 py-12 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12 mb-12">
            <div>
              <h4 className="text-amber-500 font-semibold mb-3">Twiza Mobility</h4>
              <p className="text-gray-400 text-sm leading-relaxed">Comparateur de location de voitures au Maroc. Trouvez et comparez les meilleures offres en quelques secondes.</p>
            </div>

            <div>
              <h4 className="text-white font-semibold mb-4">Accès rapide</h4>
              <div className="grid grid-cols-2 gap-4">
                <ul className="space-y-2 text-gray-400 text-sm">
                  <li><button onClick={handleSearch} className="hover:text-amber-500 transition">Comparer</button></li>
                  <li><button onClick={() => scrollToSection(heroRef)} className="hover:text-amber-500 transition">Réserver</button></li>
                </ul>
                <ul className="space-y-2 text-gray-400 text-sm">
                  <li><a href="/conditions-generales" className="hover:text-amber-500 transition">CGV</a></li>
                  <li><button onClick={() => router.push('/aide')} className="hover:text-amber-500 transition">Contact</button></li>
                </ul>
              </div>
            </div>

            <div>
              <h4 className="text-white font-semibold mb-4">Nous joindre</h4>
              <div className="space-y-3 text-sm">
                <div className="text-gray-400">
                  <div className="font-light mb-1">WhatsApp</div>
                  <a href="tel:+212600000000" className="text-amber-500 hover:text-amber-400 transition">+212 6XX XXX XXX</a>
                </div>
                <div className="text-gray-400">
                  <div className="font-light mb-1">Email</div>
                  <a href="mailto:contact@twizamobility.ma" className="text-amber-500 hover:text-amber-400 transition">contact@twizamobility.ma</a>
                </div>
              </div>
            </div>
          </div>

          <div className="border-t border-gray-800 pt-8">
            <div className="flex flex-col md:flex-row justify-between items-center text-gray-400 text-sm space-y-4 md:space-y-0">
              <p>&copy; 2026 Twiza Mobility. Tous droits réservés.</p>
              <div className="flex space-x-6">
                <a href="/conditions-generales" className="hover:text-amber-500 transition">Conditions</a>
                <a href="/politique-confidentialite" className="hover:text-amber-500 transition">Politique</a>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}