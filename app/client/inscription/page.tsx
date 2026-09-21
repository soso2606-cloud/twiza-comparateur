'use client';

import { Suspense, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { ArrowLeft, Eye, EyeOff, CheckCircle2, Mail, Lock, User, Phone } from 'lucide-react';
import { supabase } from '@/lib/supabaseClient';

function InscriptionForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get('redirect') || '/client/tableau-de-bord';

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [hasSession, setHasSession] = useState(false);

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.firstName.trim()) {
      newErrors.firstName = 'Le pr\u00e9nom est requis';
    }
    if (!formData.lastName.trim()) {
      newErrors.lastName = 'Le nom est requis';
    }
    if (!formData.email.includes('@')) {
      newErrors.email = 'Email invalide';
    }
    if (formData.password.length < 8) {
      newErrors.password = 'Minimum 8 caract\u00e8res';
    }
    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Les mots de passe ne correspondent pas';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setIsLoading(true);

    const fullName = `${formData.firstName.trim()} ${formData.lastName.trim()}`;

    // On enregistre le nom / téléphone dans les métadonnées du compte : ils
    // resteront disponibles même si la création du profil "clients" ci-dessous
    // échoue faute de session (email de confirmation pas encore cliqué). La page
    // de connexion s'en servira pour créer le profil manquant à la première connexion.
    const { data, error } = await supabase.auth.signUp({
      email: formData.email,
      password: formData.password,
      options: {
        data: {
          name: fullName,
          phone: formData.phone.trim() || null,
        },
      },
    });

    if (error) {
      setIsLoading(false);
      setErrors({ email: error.message });
      return;
    }

    if (data.user) {
      // Tentative de création immédiate du profil. Si la confirmation par email
      // est activée, aucune session n'existe encore et cet insert échoue
      // silencieusement (bloqué par la sécurité) : c'est normal, la page de
      // connexion créera le profil dès la première connexion réussie.
      await supabase.from('clients').insert({
        id: data.user.id,
        name: fullName,
        phone: formData.phone.trim() || null,
        email: formData.email.trim(),
      });
    }

    setIsLoading(false);
    setSuccess(true);
    setHasSession(!!data.session);

    setTimeout(() => {
      if (data.session) {
        // Confirmation par email désactivée : l'utilisateur est déjà connecté.
        router.push(redirect);
      } else {
        // Confirmation par email requise : on renvoie vers la connexion,
        // le compte n'est pas encore utilisable tant que l'email n'est pas confirmé.
        router.push(`/client/connexion?redirect=${encodeURIComponent(redirect)}`);
      }
    }, data.session ? 2000 : 4000);
  };

  if (success) {
    return (
      <div className="bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 min-h-screen flex items-center justify-center px-6">
        <div className="text-center max-w-md">
          <CheckCircle2 size={64} className="text-green-500 mx-auto mb-6" />
          <h2 className="text-3xl font-light text-white mb-3">Inscription r&eacute;ussie !</h2>
          <p className="text-gray-400 mb-8">
            {hasSession
              ? 'Bienvenue chez Twiza Mobility. Vous allez être redirigé vers votre tableau de bord...'
              : 'Bienvenue chez Twiza Mobility. Vérifiez votre boîte mail pour confirmer votre compte, puis connectez-vous.'}
          </p>
          <div className="w-full bg-gray-800 rounded-full h-1 overflow-hidden">
            <div className="bg-amber-500 h-full animate-pulse" style={{ width: '100%' }}></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 text-white min-h-screen">
      <nav className="fixed top-0 w-full z-50 bg-slate-950/80 backdrop-blur-md border-b border-amber-500/10">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <button
            onClick={() => router.push('/')}
            className="flex items-center space-x-2 text-amber-500 hover:text-amber-400 transition"
          >
            <ArrowLeft size={20} />
            <span>Twiza Mobility</span>
          </button>
          <div></div>
        </div>
      </nav>

      <div className="pt-32 pb-20 px-6 flex items-center justify-center">
        <div className="w-full max-w-md">
          <div className="text-center mb-12">
            <h1 className="text-4xl font-light text-white mb-3">Cr&eacute;er un compte</h1>
            <p className="text-gray-400">Rejoignez Twiza et r&eacute;servez votre voiture facilement</p>
          </div>

          <form
            onSubmit={handleSubmit}
            className="bg-gradient-to-br from-gray-900 to-gray-950 border border-amber-500/20 rounded-2xl p-8 space-y-6 shadow-2xl"
          >
            <div>
              <label className="block text-sm text-amber-500 mb-2 font-light">PR&Eacute;NOM</label>
              <div className="relative">
                <User size={18} className="absolute left-3 top-3.5 text-gray-500" />
                <input
                  type="text"
                  value={formData.firstName}
                  onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                  placeholder="Mohammed"
                  className={`w-full bg-gray-800/50 border rounded-lg pl-10 pr-4 py-3 text-white focus:outline-none focus:border-amber-500 transition ${
                    errors.firstName ? 'border-red-500' : 'border-gray-700'
                  }`}
                />
              </div>
              {errors.firstName && <p className="text-red-500 text-sm mt-1">{errors.firstName}</p>}
            </div>

            <div>
              <label className="block text-sm text-amber-500 mb-2 font-light">NOM</label>
              <div className="relative">
                <User size={18} className="absolute left-3 top-3.5 text-gray-500" />
                <input
                  type="text"
                  value={formData.lastName}
                  onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                  placeholder="Alaoui"
                  className={`w-full bg-gray-800/50 border rounded-lg pl-10 pr-4 py-3 text-white focus:outline-none focus:border-amber-500 transition ${
                    errors.lastName ? 'border-red-500' : 'border-gray-700'
                  }`}
                />
              </div>
              {errors.lastName && <p className="text-red-500 text-sm mt-1">{errors.lastName}</p>}
            </div>

            <div>
              <label className="block text-sm text-amber-500 mb-2 font-light">EMAIL</label>
              <div className="relative">
                <Mail size={18} className="absolute left-3 top-3.5 text-gray-500" />
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="vous@exemple.com"
                  className={`w-full bg-gray-800/50 border rounded-lg pl-10 pr-4 py-3 text-white focus:outline-none focus:border-amber-500 transition ${
                    errors.email ? 'border-red-500' : 'border-gray-700'
                  }`}
                />
              </div>
              {errors.email && <p className="text-red-500 text-sm mt-1">{errors.email}</p>}
            </div>

            <div>
              <label className="block text-sm text-amber-500 mb-2 font-light">T&Eacute;L&Eacute;PHONE (optionnel)</label>
              <div className="relative">
                <Phone size={18} className="absolute left-3 top-3.5 text-gray-500" />
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  placeholder="+212 6XX XXX XXX"
                  className="w-full bg-gray-800/50 border border-gray-700 rounded-lg pl-10 pr-4 py-3 text-white focus:outline-none focus:border-amber-500 transition"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm text-amber-500 mb-2 font-light">MOT DE PASSE</label>
              <div className="relative">
                <Lock size={18} className="absolute left-3 top-3.5 text-gray-500" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  placeholder="&bull;&bull;&bull;&bull;&bull;&bull;&bull;&bull;"
                  className={`w-full bg-gray-800/50 border rounded-lg pl-10 pr-12 py-3 text-white focus:outline-none focus:border-amber-500 transition ${
                    errors.password ? 'border-red-500' : 'border-gray-700'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-3.5 text-gray-500 hover:text-amber-500"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {errors.password && <p className="text-red-500 text-sm mt-1">{errors.password}</p>}
            </div>

            <div>
              <label className="block text-sm text-amber-500 mb-2 font-light">CONFIRMER MOT DE PASSE</label>
              <div className="relative">
                <Lock size={18} className="absolute left-3 top-3.5 text-gray-500" />
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  value={formData.confirmPassword}
                  onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                  placeholder="&bull;&bull;&bull;&bull;&bull;&bull;&bull;&bull;"
                  className={`w-full bg-gray-800/50 border rounded-lg pl-10 pr-12 py-3 text-white focus:outline-none focus:border-amber-500 transition ${
                    errors.confirmPassword ? 'border-red-500' : 'border-gray-700'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-3.5 text-gray-500 hover:text-amber-500"
                >
                  {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {errors.confirmPassword && (
                <p className="text-red-500 text-sm mt-1">{errors.confirmPassword}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 disabled:from-gray-600 disabled:to-gray-500 text-black font-semibold py-3 rounded-lg transition shadow-lg"
            >
              {isLoading ? 'Inscription en cours...' : "S'inscrire"}
            </button>

            <div className="text-center">
              <p className="text-gray-400 text-sm">
                D&eacute;j&agrave; un compte ?{' '}
                <button
                  type="button"
                  onClick={() =>
                    router.push(
                      `/client/connexion?redirect=${encodeURIComponent(redirect)}`
                    )
                  }
                  className="text-amber-500 hover:text-amber-400 font-semibold transition"
                >
                  Se connecter
                </button>
              </p>
            </div>
          </form>

          <div className="mt-8 text-center text-gray-400 text-sm space-y-3">
            <div className="flex justify-center space-x-4">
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

export default function ClientInscription() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-slate-950" />}>
      <InscriptionForm />
    </Suspense>
  );
}
