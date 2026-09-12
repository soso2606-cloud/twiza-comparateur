'use client';

import { Mail, Lock, Eye, EyeOff, ArrowLeft } from 'lucide-react';
import { useState, FormEvent } from 'react';
import { useRouter } from 'next/navigation';

export default function AgencyConnexionPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    if (!email || !password) {
      setError('Veuillez remplir tous les champs');
      setLoading(false);
      return;
    }

    if (!email.includes('@')) {
      setError('Email invalide');
      setLoading(false);
      return;
    }

    console.log('Connexion agence avec:', { email, password });
    
    setTimeout(() => {
      setLoading(false);
      router.push('/agency/tableau-de-bord');
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 text-white flex flex-col">
      {/* Header */}
      <nav className="border-b border-amber-500/10 py-6 px-6">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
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

      {/* Main Content */}
      <div className="flex-1 flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-md">
          {/* Card */}
          <div className="bg-gradient-to-br from-gray-900 to-gray-950 border border-amber-500/20 rounded-2xl p-8 shadow-2xl">
            {/* Header Card */}
            <div className="text-center mb-8">
              <h2 className="text-3xl font-light text-white mb-2">Connexion Agence</h2>
              <p className="text-gray-400">Espace partenaire Twiza</p>
            </div>

            {/* Info Box */}
            <div className="bg-amber-500/10 border border-amber-500/20 rounded-lg px-4 py-3 mb-6">
              <p className="text-amber-200 text-sm leading-relaxed">
                Connectez-vous pour gérer votre flotte, vos réservations et vos tarifs.
              </p>
            </div>

            {/* Error Message */}
            {error && (
              <div className="bg-red-500/10 border border-red-500/30 rounded-lg px-4 py-3 mb-6 text-red-400 text-sm">
                {error}
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Email */}
              <div>
                <label className="block text-sm text-amber-500 mb-3 font-light">Email Agence</label>
                <div className="relative">
                  <Mail className="absolute left-4 top-3.5 text-amber-500/50 w-5 h-5" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="agence@example.com"
                    className="w-full bg-gray-800/50 border border-gray-700 rounded-lg pl-12 pr-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-amber-500 focus:bg-gray-800 transition"
                  />
                </div>
              </div>

              {/* Password */}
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
              </div>

              {/* Forgot Password Link */}
              <div className="text-right">
                <a href="#" className="text-sm text-amber-500 hover:text-amber-400 transition font-light">
                  Mot de passe oublié ?
                </a>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 disabled:from-gray-600 disabled:to-gray-500 text-black font-semibold py-3 rounded-lg transition shadow-lg"
              >
                {loading ? 'Connexion en cours...' : 'Se connecter'}
              </button>
            </form>

            {/* Divider */}
            <div className="my-6 flex items-center">
              <div className="flex-1 border-t border-gray-700"></div>
              <div className="px-3 text-gray-500 text-sm">ou</div>
              <div className="flex-1 border-t border-gray-700"></div>
            </div>

            {/* Create Account */}
            <p className="text-center text-gray-400 text-sm">
              Vous n'êtes pas encore partenaire ?{' '}
              <button
                onClick={() => router.push('/agency/inscription')}
                className="text-amber-500 hover:text-amber-400 transition font-semibold"
              >
                Rejoindre Twiza
              </button>
            </p>
          </div>

          {/* Info Message */}
          <div className="mt-8 bg-gray-900/50 border border-gray-800 rounded-lg p-6">
            <h3 className="text-amber-500 font-semibold mb-3">Avantages partenaires :</h3>
            <ul className="text-gray-400 text-sm space-y-2">
              <li className="flex items-start space-x-2">
                <span className="text-amber-500 mt-1">✓</span>
                <span>Accès à un réseau de clients nationaux</span>
              </li>
              <li className="flex items-start space-x-2">
                <span className="text-amber-500 mt-1">✓</span>
                <span>Gestion centralisée de votre flotte</span>
              </li>
              <li className="flex items-start space-x-2">
                <span className="text-amber-500 mt-1">✓</span>
                <span>Tarification flexible et dynamique</span>
              </li>
              <li className="flex items-start space-x-2">
                <span className="text-amber-500 mt-1">✓</span>
                <span>Support dédié 24/7</span>
              </li>
            </ul>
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
