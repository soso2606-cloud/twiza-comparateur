'use client';

'use client';

import { Building2, Mail, Lock, Phone, MapPin, Eye, EyeOff, ArrowLeft, CheckCircle } from 'lucide-react';
import { useState, FormEvent } from 'react';
import { useRouter } from 'next/navigation';

export default function AgencyInscriptionPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [step, setStep] = useState(1); // Step 1: Info de base, Step 2: Adresse, Step 3: Détails
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Step 1: Info de base
  const [nomAgence, setNomAgence] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');

  // Step 2: Adresse
  const [ville, setVille] = useState('');
  const [adresse, setAdresse] = useState('');
  const [codePostal, setCodePostal] = useState('');

  // Step 3: Détails
  const [nombreVehicules, setNombreVehicules] = useState('');
  const [typesVehicules, setTypesVehicules] = useState<string[]>([]);
  const [agrement, setAgrement] = useState(false);

  const handleNextStep = () => {
    setError('');
    
    if (step === 1) {
      if (!nomAgence || !email || !password || !phone) {
        setError('Veuillez remplir tous les champs');
        return;
      }
      if (!email.includes('@')) {
        setError('Email invalide');
        return;
      }
      if (password.length < 8) {
        setError('Le mot de passe doit faire au moins 8 caractères');
        return;
      }
      setStep(2);
    } else if (step === 2) {
      if (!ville || !adresse || !codePostal) {
        setError('Veuillez remplir tous les champs');
        return;
      }
      setStep(3);
    }
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');

    if (!nombreVehicules || typesVehicules.length === 0 || !agrement) {
      setError('Veuillez compléter tous les champs');
      return;
    }

    setLoading(true);

    // TODO: Intégrer Supabase auth ici
    console.log('Inscription agence:', {
      nomAgence,
      email,
      phone,
      ville,
      adresse,
      codePostal,
      nombreVehicules,
      typesVehicules,
    });

    setTimeout(() => {
      setLoading(false);
      router.push('/agency/dashboard');
    }, 2000);
  };

  const toggleVehicleType = (type: string) => {
    setTypesVehicules(prev =>
      prev.includes(type)
        ? prev.filter(t => t !== type)
        : [...prev, type]
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 text-white flex flex-col">
      {/* Header */}
      <nav className="border-b border-amber-500/10 py-6 px-6">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <button 
            onClick={() => router.push('/agency/connexion')}
            className="flex items-center space-x-2 text-amber-500 hover:text-amber-400 transition"
          >
            <ArrowLeft size={20} />
            <span className="font-light">Retour</span>
          </button>
          <h1 className="text-2xl font-light text-amber-500">Twiza Mobility</h1>
          <div className="w-20"></div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="flex-1 flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-2xl">
          {/* Progress Steps */}
          <div className="mb-8">
            <div className="flex items-center justify-between mb-4">
              {[1, 2, 3].map((s) => (
                <div key={s} className="flex items-center flex-1">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold transition ${
                    step >= s
                      ? 'bg-amber-500 text-black'
                      : 'bg-gray-700 text-gray-400'
                  }`}>
                    {step > s ? <CheckCircle size={24} /> : s}
                  </div>
                  {s < 3 && (
                    <div className={`flex-1 h-1 mx-2 transition ${
                      step > s ? 'bg-amber-500' : 'bg-gray-700'
                    }`}></div>
                  )}
                </div>
              ))}
            </div>
            <div className="flex justify-between text-xs text-gray-400">
              <span>Informations</span>
              <span>Adresse</span>
              <span>Détails</span>
            </div>
          </div>

          {/* Card */}
          <div className="bg-gradient-to-br from-gray-900 to-gray-950 border border-amber-500/20 rounded-2xl p-8 shadow-2xl">
            {/* Header Card */}
            <div className="text-center mb-8">
              <h2 className="text-3xl font-light text-white mb-2">Rejoindre Twiza</h2>
              <p className="text-gray-400">Inscription en {step === 1 ? '3 étapes' : step === 2 ? '2 étapes' : '1 étape'}</p>
            </div>

            {/* Error Message */}
            {error && (
              <div className="bg-red-500/10 border border-red-500/30 rounded-lg px-4 py-3 mb-6 text-red-400 text-sm">
                {error}
              </div>
            )}

            {/* Step 1: Informations de base */}
            {step === 1 && (
              <form className="space-y-6">
                {/* Nom Agence */}
                <div>
                  <label className="block text-sm text-amber-500 mb-3 font-light">Nom de l'agence</label>
                  <div className="relative">
                    <Building2 className="absolute left-4 top-3.5 text-amber-500/50 w-5 h-5" />
                    <input
                      type="text"
                      value={nomAgence}
                      onChange={(e) => setNomAgence(e.target.value)}
                      placeholder="Votre agence"
                      className="w-full bg-gray-800/50 border border-gray-700 rounded-lg pl-12 pr-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-amber-500 focus:bg-gray-800 transition"
                    />
                  </div>
                </div>

                {/* Email */}
                <div>
                  <label className="block text-sm text-amber-500 mb-3 font-light">Email</label>
                  <div className="relative">
                    <Mail className="absolute left-4 top-3.5 text-amber-500/50 w-5 h-5" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="contact@agence.com"
                      className="w-full bg-gray-800/50 border border-gray-700 rounded-lg pl-12 pr-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-amber-500 focus:bg-gray-800 transition"
                    />
                  </div>
                </div>

                {/* Téléphone */}
                <div>
                  <label className="block text-sm text-amber-500 mb-3 font-light">Téléphone</label>
                  <div className="relative">
                    <Phone className="absolute left-4 top-3.5 text-amber-500/50 w-5 h-5" />
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+212 6XX XXX XXX"
                      className="w-full bg-gray-800/50 border border-gray-700 rounded-lg pl-12 pr-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-amber-500 focus:bg-gray-800 transition"
                    />
                  </div>
                </div>

                {/* Mot de passe */}
                <div>
                  <label className="block text-sm text-amber-500 mb-3 font-light">Mot de passe</label>
                  <div className="relative">
                    <Lock className="absolute left-4 top-3.5 text-amber-500/50 w-5 h-5" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full bg-gray-800/50 border border-gray-700 rounded-lg pl-12 pr-12 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-amber-500 focus:bg-gray-800 transition"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-4 top-3.5 text-amber-500/50 hover:text-amber-500 transition"
                    >
                      {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                    </button>
                  </div>
                  <p className="text-xs text-gray-500 mt-2">Minimum 8 caractères</p>
                </div>

                {/* Next Button */}
                <button
                  type="button"
                  onClick={handleNextStep}
                  className="w-full bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-black font-semibold py-3 rounded-lg transition shadow-lg"
                >
                  Continuer
                </button>
              </form>
            )}

            {/* Step 2: Adresse */}
            {step === 2 && (
              <form className="space-y-6">
                {/* Ville */}
                <div>
                  <label className="block text-sm text-amber-500 mb-3 font-light">Ville</label>
                  <select
                    value={ville}
                    onChange={(e) => setVille(e.target.value)}
                    className="w-full bg-gray-800/50 border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-amber-500 transition"
                  >
                    <option value="">Choisir une ville</option>
                    <option value="rabat">Rabat</option>
                    <option value="casablanca">Casablanca</option>
                    <option value="marrakech">Marrakech</option>
                    <option value="fes">Fes</option>
                    <option value="agadir">Agadir</option>
                    <option value="tangier">Tangier</option>
                  </select>
                </div>

                {/* Adresse */}
                <div>
                  <label className="block text-sm text-amber-500 mb-3 font-light">Adresse</label>
                  <div className="relative">
                    <MapPin className="absolute left-4 top-3.5 text-amber-500/50 w-5 h-5" />
                    <input
                      type="text"
                      value={adresse}
                      onChange={(e) => setAdresse(e.target.value)}
                      placeholder="Rue, numéro"
                      className="w-full bg-gray-800/50 border border-gray-700 rounded-lg pl-12 pr-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-amber-500 focus:bg-gray-800 transition"
                    />
                  </div>
                </div>

                {/* Code Postal */}
                <div>
                  <label className="block text-sm text-amber-500 mb-3 font-light">Code Postal</label>
                  <input
                    type="text"
                    value={codePostal}
                    onChange={(e) => setCodePostal(e.target.value)}
                    placeholder="10000"
                    className="w-full bg-gray-800/50 border border-gray-700 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-amber-500 transition"
                  />
                </div>

                {/* Navigation Buttons */}
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="flex-1 bg-gray-700 hover:bg-gray-600 text-white font-semibold py-3 rounded-lg transition"
                  >
                    Retour
                  </button>
                  <button
                    type="button"
                    onClick={handleNextStep}
                    className="flex-1 bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-black font-semibold py-3 rounded-lg transition shadow-lg"
                  >
                    Continuer
                  </button>
                </div>
              </form>
            )}

            {/* Step 3: Détails */}
            {step === 3 && (
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Nombre de véhicules */}
                <div>
                  <label className="block text-sm text-amber-500 mb-3 font-light">Nombre de véhicules actuellement</label>
                  <input
                    type="number"
                    min="1"
                    value={nombreVehicules}
                    onChange={(e) => setNombreVehicules(e.target.value)}
                    placeholder="10"
                    className="w-full bg-gray-800/50 border border-gray-700 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-amber-500 transition"
                  />
                </div>

                {/* Types de véhicules */}
                <div>
                  <label className="block text-sm text-amber-500 mb-3 font-light">Types de véhicules</label>
                  <div className="grid grid-cols-2 gap-3">
                    {['Économique', 'SUV', 'Berline', 'Luxe'].map((type) => (
                      <button
                        key={type}
                        type="button"
                        onClick={() => toggleVehicleType(type)}
                        className={`p-3 rounded-lg border transition ${
                          typesVehicules.includes(type)
                            ? 'border-amber-500 bg-amber-500/10 text-amber-400'
                            : 'border-gray-700 bg-gray-800/50 text-gray-400 hover:border-amber-500/50'
                        }`}
                      >
                        {type}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Agrément */}
                <div className="bg-amber-500/10 border border-amber-500/20 rounded-lg p-4">
                  <label className="flex items-start space-x-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={agrement}
                      onChange={(e) => setAgrement(e.target.checked)}
                      className="mt-1"
                    />
                    <span className="text-sm text-amber-200 leading-relaxed">
                      Je confirme que mon agence est dûment agréée pour la location de véhicules et que j'accepte les conditions d'utilisation Twiza Mobility.
                    </span>
                  </label>
                </div>

                {/* Navigation Buttons */}
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="flex-1 bg-gray-700 hover:bg-gray-600 text-white font-semibold py-3 rounded-lg transition"
                  >
                    Retour
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="flex-1 bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 disabled:from-gray-600 disabled:to-gray-500 text-black font-semibold py-3 rounded-lg transition shadow-lg"
                  >
                    {loading ? 'Création en cours...' : 'Créer mon compte'}
                  </button>
                </div>
              </form>
            )}

            {/* Déjà partenaire */}
            {step === 1 && (
              <>
                <div className="my-6 flex items-center">
                  <div className="flex-1 border-t border-gray-700"></div>
                  <div className="px-3 text-gray-500 text-sm">ou</div>
                  <div className="flex-1 border-t border-gray-700"></div>
                </div>
                <p className="text-center text-gray-400 text-sm">
                  Vous êtes déjà partenaire ?{' '}
                  <button
                    onClick={() => router.push('/agency/connexion')}
                    className="text-amber-500 hover:text-amber-400 transition font-semibold"
                  >
                    Se connecter
                  </button>
                </p>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-gray-950 border-t border-amber-900/30 py-6 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center text-gray-400 text-sm space-y-2">
            <p>&copy; 2026 Twiza Mobility. Tous droits réservés.</p>
            <div className="flex justify-center space-x-6 text-xs">
              <a href="/conditions-generales" className="hover:text-amber-500 transition">Conditions</a>
              <a href="#" className="hover:text-amber-500 transition">Politique</a>
              <a href="/aide" className="hover:text-amber-500 transition">Aide</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}