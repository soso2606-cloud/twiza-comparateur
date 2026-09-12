'use client';

import { ArrowLeft } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function PolitiqueConfidentialite() {
  const router = useRouter();

  return (
    <div className="bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 text-white min-h-screen">
      {/* Navigation */}
      <nav className="fixed top-0 w-full z-50 bg-slate-950/80 backdrop-blur-md border-b border-amber-500/10">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <button 
            onClick={() => router.back()}
            className="flex items-center space-x-2 text-amber-500 hover:text-amber-400 transition"
          >
            <ArrowLeft size={20} />
            <span>Retour</span>
          </button>
          <h1 className="text-2xl font-light text-amber-500">Twiza Mobility</h1>
          <div></div>
        </div>
      </nav>

      {/* Contenu */}
      <div className="pt-32 pb-20 px-6">
        <div className="max-w-4xl mx-auto">
          {/* Titre */}
          <h1 className="text-5xl font-light mb-12 text-white">
            Politique de <span className="text-amber-500">Confidentialité</span>
          </h1>

          {/* Sections */}
          <div className="space-y-12">
            {/* Section 1 */}
            <section className="bg-gray-900/50 border border-amber-500/10 rounded-xl p-8">
              <h2 className="text-2xl font-light text-amber-500 mb-4">1. Collecte de Données</h2>
              <p className="text-gray-400 leading-relaxed mb-4">
                Twiza Mobility collecte vos informations personnelles uniquement pour fonctionner correctement. Cela inclut:
              </p>
              <ul className="space-y-3 text-gray-400 ml-6">
                <li>• Votre nom et adresse email</li>
                <li>• Votre numéro de téléphone (optionnel)</li>
                <li>• Vos préférences de recherche et de réservation</li>
                <li>• Les données de votre permis de conduire (pour les réservations)</li>
              </ul>
            </section>

            {/* Section 2 */}
            <section className="bg-gray-900/50 border border-amber-500/10 rounded-xl p-8">
              <h2 className="text-2xl font-light text-amber-500 mb-4">2. Utilisation de Vos Données</h2>
              <p className="text-gray-400 leading-relaxed">
                Vos données sont utilisées pour:
              </p>
              <ul className="space-y-3 text-gray-400 ml-6 mt-4">
                <li>• Traiter vos réservations de voitures</li>
                <li>• Vous envoyer des confirmations et mises à jour</li>
                <li>• Vous contacter en cas de besoin</li>
                <li>• Améliorer nos services</li>
                <li>• Prévenir les fraudes</li>
              </ul>
            </section>

            {/* Section 3 */}
            <section className="bg-gray-900/50 border border-amber-500/10 rounded-xl p-8">
              <h2 className="text-2xl font-light text-amber-500 mb-4">3. Partage de Vos Données</h2>
              <p className="text-gray-400 leading-relaxed mb-4">
                Vos données sont partagées uniquement avec:
              </p>
              <ul className="space-y-3 text-gray-400 ml-6">
                <li>• <strong>Les agences partenaires</strong> — pour traiter votre réservation</li>
                <li>• <strong>Les prestataires de paiement</strong> — pour traiter vos paiements</li>
                <li>• <strong>Les autorités légales</strong> — si requis par la loi</li>
              </ul>
              <p className="text-gray-400 leading-relaxed mt-4">
                Nous ne vendons jamais vos données à des tiers.
              </p>
            </section>

            {/* Section 4 */}
            <section className="bg-gray-900/50 border border-amber-500/10 rounded-xl p-8">
              <h2 className="text-2xl font-light text-amber-500 mb-4">4. Sécurité</h2>
              <p className="text-gray-400 leading-relaxed">
                Nous protégeons vos données avec du chiffrement et des protocoles de sécurité standards. Cependant, aucun système n'est 100% sécurisé. Nous vous recommandons de garder votre mot de passe confidentiel.
              </p>
            </section>

            {/* Section 5 */}
            <section className="bg-gray-900/50 border border-amber-500/10 rounded-xl p-8">
              <h2 className="text-2xl font-light text-amber-500 mb-4">5. Vos Droits</h2>
              <p className="text-gray-400 leading-relaxed mb-4">
                Vous avez le droit de:
              </p>
              <ul className="space-y-3 text-gray-400 ml-6">
                <li>• Accéder à vos données personnelles</li>
                <li>• Corriger vos données</li>
                <li>• Supprimer votre compte et vos données</li>
                <li>• Vous opposer à certains traitements</li>
              </ul>
              <p className="text-gray-400 leading-relaxed mt-4">
                Pour exercer ces droits, contactez-nous à: <a href="mailto:contact@twizamobility.ma" className="text-amber-500 hover:text-amber-400">contact@twizamobility.ma</a>
              </p>
            </section>

            {/* Section 6 */}
            <section className="bg-gray-900/50 border border-amber-500/10 rounded-xl p-8">
              <h2 className="text-2xl font-light text-amber-500 mb-4">6. Cookies</h2>
              <p className="text-gray-400 leading-relaxed">
                Twiza Mobility utilise des cookies pour améliorer votre expérience. Ces cookies ne stockent pas vos données sensibles. Vous pouvez les désactiver dans les paramètres de votre navigateur.
              </p>
            </section>

            {/* Section 7 */}
            <section className="bg-gray-900/50 border border-amber-500/10 rounded-xl p-8">
              <h2 className="text-2xl font-light text-amber-500 mb-4">7. Modifications</h2>
              <p className="text-gray-400 leading-relaxed">
                Nous pouvons mettre à jour cette politique de temps en temps. Les modifications seront publiées sur cette page. Votre utilisation continue de Twiza signifie que vous acceptez les mises à jour.
              </p>
            </section>

            {/* Contact */}
            <section className="bg-gradient-to-br from-amber-900/20 to-amber-900/10 border border-amber-500/20 rounded-xl p-8">
              <h2 className="text-2xl font-light text-amber-500 mb-4">Questions ?</h2>
              <p className="text-gray-400 leading-relaxed mb-4">
                Si vous avez des questions sur cette politique de confidentialité, n'hésitez pas à nous contacter:
              </p>
              <div className="space-y-2">
                <p className="text-gray-400">
                  <strong>Email:</strong> <a href="mailto:contact@twizamobility.ma" className="text-amber-500 hover:text-amber-400">contact@twizamobility.ma</a>
                </p>
                <p className="text-gray-400">
                  <strong>WhatsApp:</strong> <a href="tel:+212600000000" className="text-amber-500 hover:text-amber-400">+212 6XX XXX XXX</a>
                </p>
              </div>
            </section>
          </div>

          {/* Date */}
          <div className="mt-16 pt-8 border-t border-amber-900/30 text-gray-500 text-sm">
            <p>Dernière mise à jour: 12 septembre 2026</p>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-gray-950 border-t border-amber-900/30 py-8 px-6">
        <div className="max-w-6xl mx-auto text-center text-gray-400 text-sm">
          <p>&copy; 2026 Twiza Mobility. Tous droits réservés.</p>
        </div>
      </footer>
    </div>
  );
}