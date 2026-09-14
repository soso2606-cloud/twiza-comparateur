'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Lock, ArrowLeft } from 'lucide-react';
import { supabase } from '@/lib/supabaseClient';

export default function ClientNouveauMotDePassePage() {
  const router = useRouter();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [linkError, setLinkError] = useState('');
  const [loading, setLoading] = useState(false);
  const [ready, setReady] = useState(false);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    let mounted = true;

    async function handleRecoveryLink() {
      const hash = new URLSearchParams(window.location.hash.replace(/^#/, ''));
      const query = new URLSearchParams(window.location.search);
      const errDescription =
        hash.get('error_description') || query.get('error_description');
      if (errDescription) {
        setLinkError(decodeURIComponent(errDescription.replace(/\+/g, ' ')));
        setChecking(false);
        return;
      }

      const code = query.get('code');
      if (code) {
        const { error: exchangeError } = await supabase.auth.exchangeCodeForSession(code);
        if (!mounted) return;
        if (exchangeError) {
          setLinkError(exchangeError.message);
          setChecking(false);
          return;
        }
        setReady(true);
        setChecking(false);
        return;
      }

      const accessToken = hash.get('access_token');
      const refreshToken = hash.get('refresh_token');
      if (accessToken && refreshToken) {
        const { error: sessionError } = await supabase.auth.setSession({
          access_token: accessToken,
          refresh_token: refreshToken,
        });
        if (!mounted) return;
        if (sessionError) {
          setLinkError(sessionError.message);
          setChecking(false);
          return;
        }
        setReady(true);
        setChecking(false);
        return;
      }

      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!mounted) return;
      if (session) {
        setReady(true);
      } else {
        setLinkError(
          "Aucun lien de r\u00e9initialisation valide n'a \u00e9t\u00e9 d\u00e9tect\u00e9. Le lien a peut-\u00eatre expir\u00e9 (validit\u00e9 1h) ou a d\u00e9j\u00e0 \u00e9t\u00e9 utilis\u00e9."
        );
      }
      setChecking(false);
    }

    handleRecoveryLink();

    const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
      if (mounted && session && (event === 'PASSWORD_RECOVERY' || event === 'SIGNED_IN')) {
        setReady(true);
        setLinkError('');
      }
    });

    return () => {
      mounted = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    if (password.length < 6) {
      setError('Le mot de passe doit contenir au moins 6 caract\u00e8res.');
      return;
    }
    if (password !== confirm) {
      setError('Les deux mots de passe ne correspondent pas.');
      return;
    }
    setLoading(true);
    const { error: updateError } = await supabase.auth.updateUser({ password });
    setLoading(false);
    if (updateError) {
      setError(updateError.message);
      return;
    }
    router.push('/client/tableau-de-bord');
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
              <h2 className="text-3xl font-light text-white mb-2">Nouveau mot de passe</h2>
              <p className="text-gray-400">Mon espace client</p>
            </div>

            {checking ? (
              <p className="text-center text-gray-400 text-sm">V&eacute;rification du lien...</p>
            ) : ready ? (
              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <label className="block text-sm text-amber-500 mb-3 font-light">
                    Nouveau mot de passe
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-4 top-3.5 text-amber-500/50 w-5 h-5" />
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="&bull;&bull;&bull;&bull;&bull;&bull;&bull;&bull;"
                      className="w-full bg-gray-800/50 border border-gray-700 rounded-lg pl-12 pr-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-amber-500 transition"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm text-amber-500 mb-3 font-light">
                    Confirmer le mot de passe
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-4 top-3.5 text-amber-500/50 w-5 h-5" />
                    <input
                      type="password"
                      value={confirm}
                      onChange={(e) => setConfirm(e.target.value)}
                      placeholder="&bull;&bull;&bull;&bull;&bull;&bull;&bull;&bull;"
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
                  {loading ? 'Mise \u00e0 jour...' : 'D\u00e9finir le nouveau mot de passe'}
                </button>
              </form>
            ) : (
              <div className="space-y-4 text-center">
                <p className="text-red-400 text-sm">
                  {linkError || 'Ouvrez cette page depuis le lien re\u00e7u par email.'}
                </p>
                <button
                  onClick={() => router.push('/client/mot-de-passe-oublie')}
                  className="text-amber-500 hover:text-amber-400 text-sm font-semibold transition"
                >
                  Redemander un lien
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}