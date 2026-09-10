import Footer from '@/app/components/footer';

export default function ConditionsGenerales() {
  return (
    <div className="bg-[#121212] text-[#F4F4F0] min-h-screen">
      <div className="max-w-4xl mx-auto px-4 py-16">
        <h1 className="text-5xl font-fraunces text-[#D4AF37] mb-12">Conditions Générales</h1>

        <div className="space-y-8">
          <section>
            <h2 className="text-2xl font-fraunces text-[#D4AF37] mb-4">1. IDENTIFICATION</h2>
            <p className="mb-2"><strong>Dénomination:</strong> Twiza Mobility</p>
            <p className="mb-2"><strong>Registre de Commerce:</strong> [RC_MAROC]</p>
            <p className="mb-2"><strong>ICE:</strong> [ICE]</p>
            <p className="mb-2"><strong>SIRET:</strong> [SIRET]</p>
            <p className="mb-2"><strong>Adresse:</strong> [ADRESSE]</p>
            <p><strong>Email:</strong> support@twizamobility.ma</p>
          </section>

          <section>
            <h2 className="text-2xl font-fraunces text-[#D4AF37] mb-4">2. AGENCES</h2>
            <p className="mb-4">Inscription gratuite. Après 1 mois: 150 DH/mois (standard) ou 250-300 DH/mois (prestige).</p>
            <p className="mb-4">Commission: 30 MAD/jour par réservation confirmée via Twiza.</p>
          </section>

          <section>
            <h2 className="text-2xl font-fraunces text-[#D4AF37] mb-4">3. CLIENTS</h2>
            <p>Création de compte obligatoire. Paiement en ligne, déblocage après signature du contrat.</p>
          </section>

          <section>
            <h2 className="text-2xl font-fraunces text-[#D4AF37] mb-4">7. EXONÉRATION TOTALE</h2>
            <p className="bg-[#1A1A1A] p-4 rounded border-l-4 border-[#D4AF37] italic mb-4">
              <strong>Twiza ne loue pas, ne pilote pas, n'arbitre pas, n'assure pas.</strong> Elle connecte, reçoit l'argent, le verse. C'est tout.
            </p>
            <p className="mb-4"><strong>Responsabilités:</strong></p>
            <ul className="list-disc ml-6 space-y-2 mb-4">
              <li>L'agence = responsable du véhicule, de l'assurance, du service</li>
              <li>Le client = responsable des dégâts, du permis, du code de la route</li>
              <li>Twiza = responsable de rien</li>
            </ul>
            <p><strong>Litiges:</strong> Les conflits client ↔ agence sont réglés entre eux. Twiza n'intervient pas.</p>
          </section>
        </div>
      </div>

      <Footer />
    </div>
  );
}