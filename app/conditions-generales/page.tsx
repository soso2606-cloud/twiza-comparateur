'use client';

import { ArrowLeft } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function ConditionsGenerales() {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 text-white">
      <nav className="border-b border-amber-500/10 py-6 px-6 bg-slate-950/80 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <button
            onClick={() => router.push('/')}
            className="flex items-center space-x-2 text-amber-500 hover:text-amber-400 transition"
          >
            <ArrowLeft size={20} />
            <span className="font-light">Retour</span>
          </button>
          <h1 className="text-2xl font-light text-amber-500">Twiza Mobility</h1>
          <div className="w-20"></div>
        </div>
      </nav>

      <div className="max-w-4xl mx-auto px-6 py-16">
        <h1 className="text-4xl font-light mb-2">Conditions G&eacute;n&eacute;rales d'Utilisation</h1>
        <p className="text-gray-500 mb-12">Twiza Mobility &mdash; derni&egrave;re mise &agrave; jour : 4 octobre 2026</p>

        <div className="space-y-8">
          <section className="bg-gray-900/50 border border-amber-500/10 rounded-xl p-8">
            <h2 className="text-2xl font-light text-amber-500 mb-4">1. Objet et statut de la plateforme</h2>
            <p className="text-gray-400 leading-relaxed mb-4">
              Twiza Mobility (ci-apr&egrave;s "Twiza") est une plateforme en ligne qui met en
              relation des personnes souhaitant louer un v&eacute;hicule ("le Client") avec des
              agences de location de v&eacute;hicules ind&eacute;pendantes partenaires ("l'Agence").
            </p>
            <p className="text-gray-400 leading-relaxed">
              Twiza n'est <strong className="text-white">ni propri&eacute;taire, ni loueur, ni assureur</strong> des
              v&eacute;hicules propos&eacute;s. Twiza agit exclusivement en tant
              qu'interm&eacute;diaire technique de mise en relation. Le contrat de location est
              conclu directement entre le Client et l'Agence, qui reste seule responsable de
              l'ex&eacute;cution de la prestation de location.
            </p>
          </section>

          <section className="bg-gray-900/50 border border-amber-500/10 rounded-xl p-8">
            <h2 className="text-2xl font-light text-amber-500 mb-4">2. Cr&eacute;ation de compte</h2>
            <p className="text-gray-400 leading-relaxed">
              L'utilisation de Twiza n&eacute;cessite la cr&eacute;ation d'un compte, aussi bien
              c&ocirc;t&eacute; Client que c&ocirc;t&eacute; Agence. Chaque utilisateur s'engage &agrave;
              fournir des informations exactes et &agrave; jour, et &agrave; conserver la
              confidentialit&eacute; de ses identifiants de connexion. Le Client doit &ecirc;tre
              majeur et titulaire d'un permis de conduire valide pour effectuer une r&eacute;servation.
            </p>
          </section>

          <section className="bg-gray-900/50 border border-amber-500/10 rounded-xl p-8">
            <h2 className="text-2xl font-light text-amber-500 mb-4">3. Fonctionnement de la r&eacute;servation</h2>
            <ul className="space-y-3 text-gray-400 ml-6">
              <li>&bull; Le Client recherche un v&eacute;hicule disponible via le comparateur et soumet une demande de r&eacute;servation.</li>
              <li>&bull; Cette demande est transmise &agrave; l'Agence concern&eacute;e, qui doit la confirmer ou la refuser.</li>
              <li>&bull; La r&eacute;servation n'est d&eacute;finitive qu'apr&egrave;s confirmation explicite par l'Agence.</li>
              <li>&bull; <strong className="text-white">Au moment de la r&eacute;servation, le Client paie en ligne, via la plateforme Twiza, des frais de r&eacute;servation</strong> dont le montant d&eacute;pend de la dur&eacute;e de la location. Ces frais r&eacute;mun&egrave;rent le service de mise en relation fourni par Twiza ; ils sont <strong className="text-white">distincts et non d&eacute;ductibles</strong> du prix de la location.</li>
              <li>&bull; <strong className="text-white">Le prix de la location lui-m&ecirc;me est pay&eacute; directement &agrave; l'Agence</strong>, sur place, au moment de la remise du v&eacute;hicule. Il ne transite &agrave; aucun moment par Twiza.</li>
              <li>&bull; Un code de confirmation, communiqu&eacute; au Client par email d&egrave;s le paiement des frais de r&eacute;servation, doit &ecirc;tre pr&eacute;sent&eacute; &agrave; l'Agence lors de la prise en charge du v&eacute;hicule.</li>
              <li>&bull; Les conditions pr&eacute;cises de la location (&eacute;tat des lieux, caution, kilom&eacute;trage, carburant, assurance) sont fix&eacute;es par l'Agence et accept&eacute;es directement par le Client lors de la prise en charge du v&eacute;hicule.</li>
            </ul>
          </section>

          <section className="bg-gray-900/50 border border-amber-500/10 rounded-xl p-8">
            <h2 className="text-2xl font-light text-amber-500 mb-4">4. Annulation</h2>
            <p className="text-gray-400 leading-relaxed">
              Une r&eacute;servation en attente peut &ecirc;tre annul&eacute;e par l'Agence &agrave; tout
              moment avant confirmation ; dans ce cas, les frais de r&eacute;servation pay&eacute;s par
              le Client lui sont int&eacute;gralement rembours&eacute;s. Une fois la r&eacute;servation
              confirm&eacute;e par l'Agence, les conditions d'annulation et de remboursement de la
              location sont celles fix&eacute;es par l'Agence et communiqu&eacute;es au Client ; les
              frais de r&eacute;servation pay&eacute;s &agrave; Twiza, qui r&eacute;mun&egrave;rent un
              service de mise en relation d&eacute;j&agrave; rendu, ne sont pas remboursables apr&egrave;s
              confirmation de la r&eacute;servation par l'Agence.
            </p>
            <p className="text-gray-400 leading-relaxed mt-4">
              <strong className="text-white">Client non pr&eacute;sent&eacute; :</strong> si le Client ne
              se pr&eacute;sente pas &agrave; l'Agence dans les 3 heures suivant l'heure de remise
              pr&eacute;vue, sans annulation ni contact pr&eacute;alable, l'Agence peut le signaler &agrave;
              Twiza. Apr&egrave;s v&eacute;rification, Twiza compense l'Agence en lui offrant 7 jours
              suppl&eacute;mentaires sur son abonnement, en reconnaissance du v&eacute;hicule
              immobilis&eacute; inutilement. Cette compensation est limit&eacute;e &agrave; une fois par
              Agence et par mois.
            </p>
          </section>

          <section className="bg-gray-900/50 border border-amber-500/10 rounded-xl p-8">
            <h2 className="text-2xl font-light text-amber-500 mb-4">5. Obligations de l'Agence</h2>
            <ul className="space-y-3 text-gray-400 ml-6">
              <li>&bull; D&eacute;tenir tous les documents l&eacute;gaux n&eacute;cessaires &agrave; l'exercice de son activit&eacute; de location de v&eacute;hicules au Maroc</li>
              <li>&bull; Garantir que chaque v&eacute;hicule propos&eacute; est en bon &eacute;tat de fonctionnement, assur&eacute; et conforme aux normes routi&egrave;res en vigueur</li>
              <li>&bull; Fournir des informations exactes sur les v&eacute;hicules et les tarifs affich&eacute;s</li>
              <li>&bull; Respecter les r&eacute;servations confirm&eacute;es sur la plateforme</li>
              <li>&bull; R&eacute;pondre aux demandes du Client et assurer le service apr&egrave;s-vente li&eacute; &agrave; la location</li>
            </ul>
          </section>

          <section className="bg-gray-900/50 border border-amber-500/10 rounded-xl p-8">
            <h2 className="text-2xl font-light text-amber-500 mb-4">6. Obligations du Client</h2>
            <ul className="space-y-3 text-gray-400 ml-6">
              <li>&bull; &Ecirc;tre titulaire d'un permis de conduire valide correspondant &agrave; la cat&eacute;gorie du v&eacute;hicule lou&eacute;</li>
              <li>&bull; Fournir des informations exactes lors de la r&eacute;servation</li>
              <li>&bull; Se pr&eacute;senter &agrave; l'Agence aux date et heure convenues pour la prise en charge du v&eacute;hicule</li>
              <li>&bull; Respecter les termes du contrat de location sign&eacute; directement avec l'Agence</li>
              <li>&bull; Assumer la responsabilit&eacute; de toute infraction routi&egrave;re, amende ou dommage caus&eacute; au v&eacute;hicule pendant la dur&eacute;e de la location, dans les conditions pr&eacute;vues par ce contrat</li>
            </ul>
          </section>

          <section className="bg-gray-900/50 border border-amber-500/10 rounded-xl p-8">
            <h2 className="text-2xl font-light text-amber-500 mb-4">7. R&eacute;seau de vigilance entre agences</h2>
            <p className="text-gray-400 leading-relaxed">
              Une agence peut signaler un client sur la plateforme en cas d'incident av&eacute;r&eacute;
              (impay&eacute;, d&eacute;gradation non d&eacute;clar&eacute;e, etc.). Ce signalement est
              visible par les autres agences partenaires afin de pr&eacute;venir les risques au sein du
              r&eacute;seau. Tout signalement doit &ecirc;tre fond&eacute; et proportionn&eacute; ; Twiza
              se r&eacute;serve le droit de retirer un signalement manifestement abusif.
            </p>
          </section>

          <section className="bg-gray-900/50 border border-amber-500/10 rounded-xl p-8">
            <h2 className="text-2xl font-light text-amber-500 mb-4">8. R&eacute;mun&eacute;ration de Twiza</h2>
            <p className="text-gray-400 leading-relaxed mb-4">
              Twiza se r&eacute;mun&egrave;re de deux mani&egrave;res distinctes :
            </p>
            <ul className="space-y-3 text-gray-400 ml-6">
              <li>&bull; <strong className="text-white">Aupr&egrave;s du Client</strong>, via les frais de r&eacute;servation pay&eacute;s en ligne au moment de chaque r&eacute;servation effectu&eacute;e via le comparateur (voir article 3). Ces frais ne sont pas revers&eacute;s &agrave; l'Agence.</li>
              <li>&bull; <strong className="text-white">Aupr&egrave;s de l'Agence</strong>, via un abonnement mensuel donnant acc&egrave;s &agrave; l'outil de gestion de flotte et &agrave; la visibilit&eacute; sur le comparateur, factur&eacute; ind&eacute;pendamment du volume de r&eacute;servations.</li>
            </ul>
            <p className="text-gray-400 leading-relaxed mt-4">
              Le prix de la location, pay&eacute; directement par le Client &agrave; l'Agence, n'est
              soumis &agrave; aucune commission ni aucun pr&eacute;l&egrave;vement de la part de Twiza.
            </p>
          </section>

          <section className="bg-gray-900/50 border border-amber-500/10 rounded-xl p-8">
            <h2 className="text-2xl font-light text-amber-500 mb-4">9. Responsabilit&eacute; de Twiza</h2>
            <p className="text-gray-400 leading-relaxed mb-4">
              Twiza n'&eacute;tant pas partie au contrat de location, sa responsabilit&eacute; ne
              saurait &ecirc;tre engag&eacute;e au titre de l'ex&eacute;cution de la prestation de
              location elle-m&ecirc;me (&eacute;tat du v&eacute;hicule, respect des horaires,
              dommages, litiges relatifs au d&eacute;roulement de la location). Twiza s'engage en
              revanche &agrave; :
            </p>
            <ul className="space-y-3 text-gray-400 ml-6">
              <li>&bull; Maintenir la plateforme accessible et fonctionnelle, dans la limite des moyens raisonnables</li>
              <li>&bull; V&eacute;rifier les documents soumis par les agences avant l'attribution du badge "agence v&eacute;rifi&eacute;e"</li>
              <li>&bull; Assurer un service de support pour faciliter la r&eacute;solution des litiges, sans pour autant en &ecirc;tre l'arbitre</li>
            </ul>
          </section>

          <section className="bg-gray-900/50 border border-amber-500/10 rounded-xl p-8">
            <h2 className="text-2xl font-light text-amber-500 mb-4">10. Avis et signalements</h2>
            <p className="text-gray-400 leading-relaxed">
              Apr&egrave;s une r&eacute;servation confirm&eacute;e, le Client peut laisser un avis
              sur l'Agence. Les avis doivent &ecirc;tre sinc&egrave;res et refl&eacute;ter une
              exp&eacute;rience r&eacute;elle. Twiza se r&eacute;serve le droit de retirer tout avis
              manifestement mensonger, diffamatoire ou sans rapport avec une r&eacute;servation r&eacute;elle.
            </p>
          </section>

          <section className="bg-gray-900/50 border border-amber-500/10 rounded-xl p-8">
            <h2 className="text-2xl font-light text-amber-500 mb-4">11. Donn&eacute;es personnelles</h2>
            <p className="text-gray-400 leading-relaxed">
              Le traitement des donn&eacute;es personnelles collect&eacute;es sur Twiza est d&eacute;crit
              dans la{' '}
              <a href="/politique-confidentialite" className="text-amber-500 hover:text-amber-400 underline">
                Politique de Confidentialit&eacute;
              </a>
              , conform&eacute;ment &agrave; la loi marocaine n&deg; 09-08 relative &agrave; la protection
              des personnes physiques &agrave; l'&eacute;gard du traitement des donn&eacute;es &agrave;
              caract&egrave;re personnel.
            </p>
          </section>

          <section className="bg-gray-900/50 border border-amber-500/10 rounded-xl p-8">
            <h2 className="text-2xl font-light text-amber-500 mb-4">12. Modification des conditions</h2>
            <p className="text-gray-400 leading-relaxed">
              Twiza peut modifier les pr&eacute;sentes conditions &agrave; tout moment. Les
              utilisateurs seront inform&eacute;s de toute modification substantielle. La poursuite
              de l'utilisation de la plateforme apr&egrave;s modification vaut acceptation des
              nouvelles conditions.
            </p>
          </section>

          <section className="bg-gray-900/50 border border-amber-500/10 rounded-xl p-8">
            <h2 className="text-2xl font-light text-amber-500 mb-4">13. Droit applicable</h2>
            <p className="text-gray-400 leading-relaxed">
              Les pr&eacute;sentes conditions sont r&eacute;gies par le droit marocain. Tout litige
              relatif &agrave; leur interpr&eacute;tation ou leur ex&eacute;cution rel&egrave;ve de la
              comp&eacute;tence exclusive des tribunaux marocains comp&eacute;tents.
            </p>
          </section>

          <section className="bg-gradient-to-br from-amber-900/20 to-amber-900/10 border border-amber-500/20 rounded-xl p-8">
            <h2 className="text-xl font-light text-amber-500 mb-2">Contact</h2>
            <p className="text-gray-400">
              Pour toute question relative &agrave; ces conditions :{' '}
              <a href="mailto:contact@twizamobility.com" className="text-amber-500 hover:text-amber-400 underline">
                contact@twizamobility.com
              </a>
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
