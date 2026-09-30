'use client';

import { ArrowLeft } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function PolitiqueConfidentialite() {
  const router = useRouter();

  return (
    <div className="bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 text-white min-h-screen">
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

      <div className="pt-32 pb-20 px-6">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-5xl font-light mb-4 text-white">
            Politique de <span className="text-amber-500">Confidentialit&eacute;</span>
          </h1>
          <p className="text-gray-500 mb-12">
            Cette politique est &eacute;tablie conform&eacute;ment &agrave; la loi marocaine
            n&deg; 09-08 relative &agrave; la protection des personnes physiques &agrave;
            l'&eacute;gard du traitement des donn&eacute;es &agrave; caract&egrave;re personnel.
          </p>

          <div className="space-y-12">
            <section className="bg-gray-900/50 border border-amber-500/10 rounded-xl p-8">
              <h2 className="text-2xl font-light text-amber-500 mb-4">1. Donn&eacute;es collect&eacute;es</h2>
              <p className="text-gray-400 leading-relaxed mb-4">
                Selon votre usage de Twiza (client ou agence), nous collectons :
              </p>
              <ul className="space-y-3 text-gray-400 ml-6">
                <li>&bull; Nom, adresse email et num&eacute;ro de t&eacute;l&eacute;phone</li>
                <li>&bull; Historique de vos recherches et r&eacute;servations</li>
                <li>&bull; Pour les agences : documents d'identification professionnelle (RC, ICE, carte grise des v&eacute;hicules)</li>
                <li>&bull; Les messages &eacute;chang&eacute;s avec notre support</li>
              </ul>
              <p className="text-gray-400 leading-relaxed mt-4">
                Twiza ne collecte ni ne stocke aucune donn&eacute;e de carte bancaire sur ses propres
                serveurs : le paiement en ligne est trait&eacute; par un prestataire de paiement
                s&eacute;curis&eacute; tiers. Les fonds sont conserv&eacute;s jusqu'&agrave; la remise
                du v&eacute;hicule, puis revers&eacute;s &agrave; l'Agence.
              </p>
            </section>

            <section className="bg-gray-900/50 border border-amber-500/10 rounded-xl p-8">
              <h2 className="text-2xl font-light text-amber-500 mb-4">2. Utilisation de vos donn&eacute;es</h2>
              <ul className="space-y-3 text-gray-400 ml-6">
                <li>&bull; Traiter vos demandes de r&eacute;servation et les transmettre &agrave; l'agence concern&eacute;e</li>
                <li>&bull; Vous envoyer des confirmations et mises &agrave; jour li&eacute;es &agrave; vos r&eacute;servations</li>
                <li>&bull; R&eacute;pondre &agrave; vos demandes de support</li>
                <li>&bull; V&eacute;rifier les documents des agences avant l'attribution du badge "agence v&eacute;rifi&eacute;e"</li>
                <li>&bull; Pr&eacute;venir la fraude et prot&eacute;ger le r&eacute;seau d'agences partenaires</li>
              </ul>
            </section>

            <section className="bg-gray-900/50 border border-amber-500/10 rounded-xl p-8">
              <h2 className="text-2xl font-light text-amber-500 mb-4">3. Partage de vos donn&eacute;es</h2>
              <p className="text-gray-400 leading-relaxed mb-4">Vos donn&eacute;es sont partag&eacute;es uniquement avec :</p>
              <ul className="space-y-3 text-gray-400 ml-6">
                <li>&bull; <strong>L'agence concern&eacute;e</strong> par votre r&eacute;servation &mdash; uniquement une fois celle-ci confirm&eacute;e</li>
                <li>&bull; <strong>Les autres agences du r&eacute;seau</strong>, uniquement en cas de signalement valid&eacute; (impay&eacute;, d&eacute;gradation)</li>
                <li>&bull; <strong>Les autorit&eacute;s comp&eacute;tentes</strong>, si la loi l'exige</li>
              </ul>
              <p className="text-gray-400 leading-relaxed mt-4">
                Twiza ne vend jamais vos donn&eacute;es &agrave; des tiers &agrave; des fins commerciales.
              </p>
            </section>

            <section className="bg-gray-900/50 border border-amber-500/10 rounded-xl p-8">
              <h2 className="text-2xl font-light text-amber-500 mb-4">4. Conservation des donn&eacute;es</h2>
              <p className="text-gray-400 leading-relaxed">
                Vos donn&eacute;es sont conserv&eacute;es aussi longtemps que votre compte est
                actif. En cas de suppression de compte, vos donn&eacute;es personnelles sont
                effac&eacute;es, sous r&eacute;serve des obligations l&eacute;gales de conservation
                (comptabilit&eacute;, litiges en cours).
              </p>
            </section>

            <section className="bg-gray-900/50 border border-amber-500/10 rounded-xl p-8">
              <h2 className="text-2xl font-light text-amber-500 mb-4">5. S&eacute;curit&eacute;</h2>
              <p className="text-gray-400 leading-relaxed">
                Nous prot&eacute;geons vos donn&eacute;es avec des protocoles de s&eacute;curit&eacute;
                standards (connexion chiffr&eacute;e, acc&egrave;s restreint aux donn&eacute;es
                sensibles). Aucun syst&egrave;me n'&eacute;tant enti&egrave;rement infaillible, nous
                vous recommandons de garder votre mot de passe confidentiel et de ne jamais le
                partager.
              </p>
            </section>

            <section className="bg-gray-900/50 border border-amber-500/10 rounded-xl p-8">
              <h2 className="text-2xl font-light text-amber-500 mb-4">6. Vos droits</h2>
              <p className="text-gray-400 leading-relaxed mb-4">Conform&eacute;ment &agrave; la loi 09-08, vous avez le droit de :</p>
              <ul className="space-y-3 text-gray-400 ml-6">
                <li>&bull; Acc&eacute;der &agrave; vos donn&eacute;es personnelles</li>
                <li>&bull; Corriger des donn&eacute;es inexactes</li>
                <li>&bull; Demander la suppression de votre compte et de vos donn&eacute;es</li>
                <li>&bull; Vous opposer &agrave; certains traitements</li>
              </ul>
              <p className="text-gray-400 leading-relaxed mt-4">
                Pour exercer ces droits, contactez-nous &agrave;{' '}
                <a href="mailto:contact@twizamobility.com" className="text-amber-500 hover:text-amber-400">
                  contact@twizamobility.com
                </a>
              </p>
            </section>

            <section className="bg-gray-900/50 border border-amber-500/10 rounded-xl p-8">
              <h2 className="text-2xl font-light text-amber-500 mb-4">7. Cookies</h2>
              <p className="text-gray-400 leading-relaxed">
                Twiza utilise des cookies techniques n&eacute;cessaires au fonctionnement du site
                (maintien de votre connexion, pr&eacute;f&eacute;rences de recherche). Ces cookies
                ne contiennent aucune donn&eacute;e sensible et peuvent &ecirc;tre d&eacute;sactiv&eacute;s
                dans les param&egrave;tres de votre navigateur, au risque de perturber certaines
                fonctionnalit&eacute;s.
              </p>
            </section>

            <section className="bg-gray-900/50 border border-amber-500/10 rounded-xl p-8">
              <h2 className="text-2xl font-light text-amber-500 mb-4">8. Modifications</h2>
              <p className="text-gray-400 leading-relaxed">
                Cette politique peut &ecirc;tre mise &agrave; jour ponctuellement. Toute
                modification substantielle sera indiqu&eacute;e sur cette page avec sa date de
                mise &agrave; jour.
              </p>
            </section>

            <section className="bg-gradient-to-br from-amber-900/20 to-amber-900/10 border border-amber-500/20 rounded-xl p-8">
              <h2 className="text-2xl font-light text-amber-500 mb-4">Questions ?</h2>
              <p className="text-gray-400 leading-relaxed mb-4">
                Pour toute question sur cette politique de confidentialit&eacute; :
              </p>
              <p className="text-gray-400">
                <strong>Email :</strong>{' '}
                <a href="mailto:contact@twizamobility.com" className="text-amber-500 hover:text-amber-400">
                  contact@twizamobility.com
                </a>
              </p>
            </section>
          </div>

          <div className="mt-16 pt-8 border-t border-amber-900/30 text-gray-500 text-sm">
            <p>Derni&egrave;re mise &agrave; jour : 20 septembre 2026</p>
          </div>
        </div>
      </div>

      <footer className="bg-gray-950 border-t border-amber-900/30 py-8 px-6">
        <div className="max-w-6xl mx-auto text-center text-gray-400 text-sm">
          <p>&copy; 2026 Twiza Mobility. Tous droits r&eacute;serv&eacute;s.</p>
        </div>
      </footer>
    </div>
  );
}
