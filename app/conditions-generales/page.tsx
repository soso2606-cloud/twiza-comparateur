'use client';

import Footer from '@/components/footer';

export default function ConditionsGenerales() {
  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-4xl mx-auto px-6 py-12">
        <h1 className="text-4xl font-bold mb-8">Conditions Générales de Twiza Mobility</h1>
        
        <section className="mb-8">
          <h2 className="text-2xl font-semibold mb-4">1. Définition de la plateforme</h2>
          <p className="text-gray-700 mb-4">
            Twiza Mobility est une plateforme de comparaison et de réservation de véhicules en ligne. 
            Twiza n'est pas prestataire de services de location — nous sommes un intermédiaire technique uniquement.
          </p>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-semibold mb-4">2. Responsabilités des agences</h2>
          <ul className="list-disc list-inside text-gray-700 mb-4 space-y-2">
            <li>Propriété et état du véhicule</li>
            <li>Assurance et couverture légale</li>
            <li>Respect des normes routières marocaines</li>
            <li>Gestion directe du service client</li>
          </ul>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-semibold mb-4">3. Responsabilités des clients</h2>
          <ul className="list-disc list-inside text-gray-700 mb-4 space-y-2">
            <li>Tous les dégâts au véhicule pendant la location</li>
            <li>Amende traffic et infractions routières</li>
            <li>Respect des conditions de la réservation</li>
          </ul>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-semibold mb-4">4. Exonération de Twiza Mobility</h2>
          <p className="text-gray-700 font-semibold mb-4">
            Twiza Mobility n'est responsable de rien. Twiza = plateforme uniquement.
          </p>
          <p className="text-gray-700 mb-4">
            Les conflits client ↔ agence sont réglés directement entre les deux parties. 
            Twiza facilite le contact mais n'arbitre aucun litige.
          </p>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-semibold mb-4">5. Commission Twiza</h2>
          <p className="text-gray-700 mb-4">
            Twiza prélève une commission sur chaque réservation validée. 
            Cette commission est automatiquement calculée et déduite du paiement de l'agence.
          </p>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-semibold mb-4">6. Litige et recours</h2>
          <p className="text-gray-700 mb-4">
            Les litiges client-agence ne concernent pas Twiza. 
            Twiza fournit un espace de discussion mais n'intervient pas dans les résolutions.
          </p>
        </section>
      </div>
      
      <Footer />
    </div>
  );
}