'use client';

import { Mail, Lock, Eye, EyeOff, ArrowLeft } from 'lucide-react';
import { useState, FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabaseClient';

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

    const { data, error: authError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    setLoading(false);

    if (authError) {
      setError(authError.message);
      return;
    }

    if (data.user) {
      const { data: adminRow } = await supabase
        .from('admin_users')
        .select('user_id')
        .eq('user_id', data.user.id)
        .maybeSingle();
      if (adminRow) {
        router.push('/admin');
        return;
      }
    }

    router.push('/agence/tableau-de-bord');
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 text-white flex flex-col">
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

      <div className="flex-1 flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-md">
          <div className="bg-gradient-to-br from-gray-900 to-gray-950 border border-amber-500/20 rounded-2xl p-8 shadow-2xl">
            <div className="text-center mb-8">
              <h2 className="text-3xl font-light text-white mb-2">Connexion Agence</h2>
              <p className="text-gray-400">Espace partenaire Twiza</p>
            </div>

            <div className="bg-amber-500/10 border border-amber-500/20 rounded-lg px-4 py-3 mb-6">
              <p className="text-amber-200 text-sm leading-relaxed">
                Connectez-vous pour g&eacute;rer votre flotte, vos r&eacute;servations et vos tarifs.
              </p>
            </div>

            {error && (
              <div className="bg-red-500/10 border border-red-500/30 rounded-lg px-4 py-3 mb-6 text-red-400 text-sm">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block text-sm text-amber-500 mb-3 font-light">Email Agence</label>
                <div className="relative">
                  <Mail className="absolute left-4 top-3.5 text-amber-500/50 w-5 h-5" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="agence@exemple.com"
                    className="w-full bg-gray-800/50 border border-gray-700 rounded-lg pl-12 pr-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-amber-500 transition"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm text-amber-500 mb-3 font-light">Mot de passe</label>
                <div className="relative">
                  <Lock className="absolute left-4 top-3.5 text-amber-500/50 w-5 h-5" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="&bull;&bull;&bull;&bull;&bull;&bull;&bull;&bull;"
                    className="w-full bg-gray-800/50 border border-gray-700 rounded-lg pl-12 pr-12 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-amber-500 transition"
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

              <div className="text-right">
                <a
                  href="/agence/mot-de-passe-oublie"
                  className="text-sm text-amber-500 hover:text-amber-400 transition font-light"
                >
                  Mot de passe oubli&eacute; ?
                </a>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 disabled:from-gray-600 disabled:to-gray-500 text-black font-semibold py-3 rounded-lg transition shadow-lg"
              >
                {loading ? 'Connexion en cours...' : 'Se connecter'}
              </button>

              <div className="text-center text-gray-400 text-sm">
                <span>Pas encore inscrit ? </span>
                <a
                  href="/agence/inscription"
                  className="text-amber-500 hover:text-amber-400 font-semibold transition"
                >
                  Cr&eacute;er un compte
                </a>
              </div>
            </form>
          </div>

          <div className="mt-8 text-center text-gray-400 text-sm space-y-3">
            <p>
              Besoin d'aide ?{' '}
              <a href="/aide" className="text-amber-500 hover:text-amber-400 transition">
                Contactez-nous
              </a>
            </p>
            <div className="flex justify-center space-x-4 pt-4 border-t border-gray-700">
              <a href="/conditions-generales" className="hover:text-amber-500 transition">
                Conditions
              </a>
              <a href="/politique-confidentialite" className="hover:text-amber-500 transition">
                Politique
              </a>
              <a href="/aide" className="hover:text-amber-500 transition">
                Aide
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}