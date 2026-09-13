'use client';

import Footer from '@/components/footer';

export default function ConditionsGenerales() {
  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-4xl mx-auto px-6 py-12">
        <h1 className="text-4xl font-bold mb-2">Conditions G&eacute;n&eacute;rales d'Utilisation</h1>
        <p className="text-gray-500 mb-10">Twiza Mobility &mdash; derni&egrave;re mise &agrave; jour : 13 septembre 2026</p>

        <section className="mb-8">
          <h2 className="text-2xl font-semibold mb-4">1. Objet et statut de la plateforme</h2>
          <p className="text-gray-700 mb-4">
            Twiza Mobility (ci-apr&egrave;s "Twiza") est une plateforme en ligne qui met en
            relation des personnes souhaitant louer un v&eacute;hicule ("le Client") avec des
            agences de location de v&eacute;hicules ind&eacute;pendantes partenaires ("l'Agence").
          </p>
          <p className="text-gray-700 mb-4">
            Twiza n'est <strong>ni propri&eacute;taire, ni loueur, ni assureur</strong> des
            v&eacute;hicules propos&eacute;s. Twiza agit exclusivement en tant
            qu'interm&eacute;diaire technique de mise en relation. Le contrat de location est
            conclu directement entre le Client et l'Agence, qui reste seule responsable de
            l'ex&eacute;cution de la prestation de location.
          </p>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-semibold mb-4">2. Cr&eacute;ation de compte</h2>
          <p className="text-gray-700 mb-4">
            L'utilisation de Twiza n&eacute;cessite la cr&eacute;ation d'un compte, aussi bien
            c&ocirc;t&eacute; Client que c&ocirc;t&eacute; Agence. Chaque utilisateur s'engage &agrave;
            fournir des informations exactes et &agrave; jour, et &agrave; conserver la
            confidentialit&eacute; de ses identifiants de connexion. Le Client doit &ecirc;tre
            majeur et titulaire d'un permis de conduire valide pour effectuer une r&eacute;servation.
          </p>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-semibold mb-4">3. Fonctionnement de la r&eacute;servation</h2>
          <ul className="list-disc list-inside text-gray-700 mb-4 space-y-2">
            <li>Le Client recherche un v&eacute;hicule disponible via le comparateur et soumet une demande de r&eacute;servation.</li>
            <li>Cette demande est transmise &agrave; l'Agence concern&eacute;e, qui doit la confirmer ou la refuser.</li>
            <li>La r&eacute;servation n'est d&eacute;finitive qu'apr&egrave;s confirmation explicite par l'Agence.</li>
            <li>
              <strong>Le paiement de la location s'effectue directement aupr&egrave;s de l'Agence</strong>,
              selon les modalit&eacute;s que celle-ci indique (esp&egrave;ces, carte, virement) ; Twiza
              n'encaisse actuellement aucun paiement pour le compte du Client ou de l'Agence.
            </li>
            <li>Les conditions pr&eacute;cises de la location (&eacute;tat des lieux, caution, kilom&eacute;trage, carburant, assurance) sont fix&eacute;es par l'Agence et accept&eacute;es directement par le Client lors de la prise en charge du v&eacute;hicule.</li>
          </ul>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-semibold mb-4">4. Annulation</h2>
          <p className="text-gray-700 mb-4">
            Une r&eacute;servation en attente peut &ecirc;tre annul&eacute;e par l'Agence &agrave; tout
            moment avant confirmation. Une fois confirm&eacute;e, les conditions d'annulation et
            de remboursement sont celles fix&eacute;es directement par l'Agence, aucun paiement
            n'&eacute;tant collect&eacute; par Twiza au moment de la r&eacute;servation.
          </p>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-semibold mb-4">5. Obligations de l'Agence</h2>
          <ul className="list-disc list-inside text-gray-700 mb-4 space-y-2">
            <li>D&eacute;tenir tous les documents l&eacute;gaux n&eacute;cessaires &agrave; l'exercice de son activit&eacute; de location de v&eacute;hicules au Maroc</li>
            <li>Garantir que chaque v&eacute;hicule propos&eacute; est en bon &eacute;tat de fonctionnement, assur&eacute; et conforme aux normes routi&egrave;res en vigueur</li>
            <li>Fournir des informations exactes sur les v&eacute;hicules et les tarifs affich&eacute;s</li>
            <li>Respecter les r&eacute;servations confirm&eacute;es sur la plateforme</li>
            <li>R&eacute;pondre aux demandes du Client et assurer le service apr&egrave;s-vente li&eacute; &agrave; la location</li>
          </ul>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-semibold mb-4">6. Obligations du Client</h2>
          <ul className="list-disc list-inside text-gray-700 mb-4 space-y-2">
            <li>&Ecirc;tre titulaire d'un permis de conduire valide correspondant &agrave; la cat&eacute;gorie du v&eacute;hicule lou&eacute;</li>
            <li>Fournir des informations exactes lors de la r&eacute;servation</li>
            <li>Se pr&eacute;senter &agrave; l'Agence aux date et heure convenues pour la prise en charge du v&eacute;hicule</li>
            <li>Respecter les termes du contrat de location sign&eacute; directement avec l'Agence</li>
            <li>Assumer la responsabilit&eacute; de toute infraction routi&egrave;re, amende ou dommage caus&eacute; au v&eacute;hicule pendant la dur&eacute;e de la location, dans les conditions pr&eacute;vues par ce contrat</li>
          </ul>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-semibold mb-4">7. R&eacute;seau de vigilance entre agences</h2>
          <p className="text-gray-700 mb-4">
            Une agence peut signaler un client sur la plateforme en cas d'incident av&eacute;r&eacute;
            (impay&eacute;, d&eacute;gradation non d&eacute;clar&eacute;e, etc.). Ce signalement est
            visible par les autres agences partenaires afin de pr&eacute;venir les risques au sein du
            r&eacute;seau. Tout signalement doit &ecirc;tre fond&eacute; et proportionn&eacute; ; Twiza
            se r&eacute;serve le droit de retirer un signalement manifestement abusif.
          </p>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-semibold mb-4">8. R&eacute;mun&eacute;ration de Twiza</h2>
          <p className="text-gray-700 mb-4">
            Twiza per&ccedil;oit une commission aupr&egrave;s de l'Agence sur chaque r&eacute;servation
            confirm&eacute;e issue du comparateur Twiza. Cette commission est factur&eacute;e
            mensuellement &agrave; l'Agence et ne fait l'objet d'aucun pr&eacute;l&egrave;vement direct
            aupr&egrave;s du Client. Les r&eacute;servations qu'une Agence conclut directement avec ses
            propres clients, en dehors du comparateur, ne sont soumises &agrave; aucune commission.
          </p>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-semibold mb-4">9. Responsabilit&eacute; de Twiza</h2>
          <p className="text-gray-700 mb-4">
            Twiza n'&eacute;tant pas partie au contrat de location, sa responsabilit&eacute; ne
            saurait &ecirc;tre engag&eacute;e au titre de l'ex&eacute;cution de la prestation de
            location elle-m&ecirc;me (&eacute;tat du v&eacute;hicule, respect des horaires,
            dommages, litiges relatifs au d&eacute;roulement de la location). Twiza s'engage en
            revanche &agrave; :
          </p>
          <ul className="list-disc list-inside text-gray-700 mb-4 space-y-2">
            <li>Maintenir la plateforme accessible et fonctionnelle, dans la limite des moyens raisonnables</li>
            <li>V&eacute;rifier les documents soumis par les agences avant l'attribution du badge "agence v&eacute;rifi&eacute;e"</li>
            <li>Assurer un service de support pour faciliter la r&eacute;solution des litiges, sans pour autant en &ecirc;tre l'arbitre</li>
          </ul>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-semibold mb-4">10. Avis et signalements</h2>
          <p className="text-gray-700 mb-4">
            Apr&egrave;s une r&eacute;servation confirm&eacute;e, le Client peut laisser un avis
            sur l'Agence. Les avis doivent &ecirc;tre sinc&egrave;res et refl&eacute;ter une
            exp&eacute;rience r&eacute;elle. Twiza se r&eacute;serve le droit de retirer tout avis
            manifestement mensonger, diffamatoire ou sans rapport avec une r&eacute;servation r&eacute;elle.
          </p>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-semibold mb-4">11. Donn&eacute;es personnelles</h2>
          <p className="text-gray-700 mb-4">
            Le traitement des donn&eacute;es personnelles collect&eacute;es sur Twiza est d&eacute;crit
            dans la{' '}
            <a href="/politique-confidentialite" className="text-amber-700 underline">
              Politique de Confidentialit&eacute;
            </a>
            , conform&eacute;ment &agrave; la loi marocaine n&deg; 09-08 relative &agrave; la protection
            des personnes physiques &agrave; l'&eacute;gard du traitement des donn&eacute;es &agrave;
            caract&egrave;re personnel.
          </p>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-semibold mb-4">12. Modification des conditions</h2>
          <p className="text-gray-700 mb-4">
            Twiza peut modifier les pr&eacute;sentes conditions &agrave; tout moment. Les
            utilisateurs seront inform&eacute;s de toute modification substantielle. La poursuite
            de l'utilisation de la plateforme apr&egrave;s modification vaut acceptation des
            nouvelles conditions.
          </p>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-semibold mb-4">13. Droit applicable</h2>
          <p className="text-gray-700 mb-4">
            Les pr&eacute;sentes conditions sont r&eacute;gies par le droit marocain. Tout litige
            relatif &agrave; leur interpr&eacute;tation ou leur ex&eacute;cution rel&egrave;ve de la
            comp&eacute;tence exclusive des tribunaux marocains comp&eacute;tents.
          </p>
        </section>

        <section className="mb-8 rounded-xl bg-amber-50 border border-amber-200 p-6">
          <h2 className="text-xl font-semibold mb-2">Contact</h2>
          <p className="text-gray-700">
            Pour toute question relative &agrave; ces conditions :{' '}
            <a href="mailto:contact@twizamobility.ma" className="text-amber-700 underline">
              contact@twizamobility.ma
            </a>
          </p>
        </section>
      </div>

      <Footer />
    </div>
  );
}
