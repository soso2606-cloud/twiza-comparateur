'use client';

import { Mail, ArrowLeft } from 'lucide-react';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabaseClient';

export default function ClientMotDePasseOubliePage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    if (!email) {
      setError('Veuillez saisir votre adresse email.');
      return;
    }
    setLoading(true);
    const { error: resetError } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: window.location.origin + '/client/nouveau-mot-de-passe',
    });
    setLoading(false);
    if (resetError) {
      setError(resetError.message);
      return;
    }
    setSent(true);
  }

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
              <h2 className="text-3xl font-light text-white mb-2">Mot de passe oubli&eacute;</h2>
              <p className="text-gray-400">Mon espace client</p>
            </div>

            {sent ? (
              <div className="space-y-6 text-center">
                <p className="text-gray-400 text-sm">
                  Si un compte existe avec cette adresse email, un lien de
                  r&eacute;initialisation vient de vous &ecirc;tre envoy&eacute;.
                </p>
                <button
                  onClick={() => router.push('/client/connexion')}
                  className="text-amber-500 hover:text-amber-400 text-sm font-semibold transition"
                >
                  Retour &agrave; la connexion
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <label className="block text-sm text-amber-500 mb-3 font-light">Email</label>
                  <div className="relative">
                    <Mail className="absolute left-4 top-3.5 text-amber-500/50 w-5 h-5" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="vous@exemple.com"
                      className="w-full bg-gray-800/50 border border-gray-700 rounded-lg pl-12 pr-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-amber-500 transition"
                    />
                  </div>
                </div>

                {error && <p className="text-red-400 text-sm">{error}</p>}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 disabled:from-gray-600 disabled:to-gray-500 text-black font-semibold py-3 rounded-lg transition shadow-lg"
                >
                  {loading ? 'Envoi...' : 'Envoyer le lien'}
                </button>

                <div className="text-center">
                  <button
                    type="button"
                    onClick={() => router.push('/client/connexion')}
                    className="text-gray-400 hover:text-white text-sm transition"
                  >
                    Retour &agrave; la connexion
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}