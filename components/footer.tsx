export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-gray-900 text-white mt-16">
      <div className="max-w-4xl mx-auto px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
          {/* Colonne 1 */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Twiza Mobility</h3>
            <p className="text-gray-400 text-sm">
              Plateforme de comparaison et réservation de voitures au Maroc.
            </p>
          </div>

          {/* Colonne 2 */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Liens</h3>
            <ul className="space-y-2 text-sm">
              <li><a href="/" className="text-gray-400 hover:text-white">Accueil</a></li>
              <li><a href="/conditions-generales" className="text-gray-400 hover:text-white">CGV</a></li>
              <li><a href="/contact" className="text-gray-400 hover:text-white">Contact</a></li>
            </ul>
          </div>

          {/* Colonne 3 */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Contact</h3>
            <p className="text-gray-400 text-sm">
              WhatsApp: +212 6XX XXX XXX<br />
              Email: contact@twizamobility.com
            </p>
          </div>
        </div>

        <div className="border-t border-gray-700 pt-8 text-center text-gray-400 text-sm">
          <p>&copy; {currentYear} Twiza Mobility. Tous droits réservés.</p>
        </div>
      </div>
    </footer>
  );
}
