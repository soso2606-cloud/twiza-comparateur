'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Eye, EyeOff, CheckCircle2, Mail, Lock, User, Phone } from 'lucide-react';

export default function ClientInscription() {
  const router = useRouter();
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

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.firstName.trim()) {
      newErrors.firstName = 'Le prénom est requis';
    }
    if (!formData.lastName.trim()) {
      newErrors.lastName = 'Le nom est requis';
    }
    if (!formData.email.includes('@')) {
      newErrors.email = 'Email invalide';
    }
    if (formData.password.length < 8) {
      newErrors.password = 'Minimum 8 caractères';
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
    
    // Simulation d'inscription (à remplacer par API Supabase)
    setTimeout(() => {
      setSuccess(true);
      setIsLoading(false);
      
      setTimeout(() => {
        router.push('/client/tableau-de-bord');
      }, 2000);
    }, 1500);
  };

  if (success) {
    return (
      <div className="bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 min-h-screen flex items-center justify-center px-6">
        <div className="text-center max-w-md">
          <CheckCircle2 size={64} className="text-green-500 mx-auto mb-6" />
          <h2 className="text-3xl font-light text-white mb-3">Inscription réussie !</h2>
          <p className="text-gray-400 mb-8">
            Bienvenue chez Twiza Mobility. Vous allez être redirigé vers votre tableau de bord...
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
      {/* Navigation */}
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

      {/* Contenu */}
      <div className="pt-32 pb-20 px-6 flex items-center justify-center">
        <div className="w-full max-w-md">
          <div className="text-center mb-12">
            <h1 className="text-4xl font-light text-white mb-3">Créer un compte</h1>
            <p className="text-gray-400">Rejoignez Twiza et réservez votre voiture facilement</p>
          </div>

          {/* Formulaire */}
          <form onSubmit={handleSubmit} className="bg-gradient-to-br from-gray-900 to-gray-950 border border-amber-500/20 rounded-2xl p-8 space-y-6 shadow-2xl">
            
            {/* Prénom */}
            <div>
              <label className="block text-sm text-amber-500 mb-2 font-light">PRÉNOM</label>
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

            {/* Nom */}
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

            {/* Email */}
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

            {/* Téléphone (optionnel) */}
            <div>
              <label className="block text-sm text-amber-500 mb-2 font-light">TÉLÉPHONE (optionnel)</label>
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

            {/* Mot de passe */}
            <div>
              <label className="block text-sm text-amber-500 mb-2 font-light">MOT DE PASSE</label>
              <div className="relative">
                <Lock size={18} className="absolute left-3 top-3.5 text-gray-500" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  placeholder="••••••••"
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

            {/* Confirmation mot de passe */}
            <div>
              <label className="block text-sm text-amber-500 mb-2 font-light">CONFIRMER MOT DE PASSE</label>
              <div className="relative">
                <Lock size={18} className="absolute left-3 top-3.5 text-gray-500" />
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  value={formData.confirmPassword}
                  onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                  placeholder="••••••••"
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
              {errors.confirmPassword && <p className="text-red-500 text-sm mt-1">{errors.confirmPassword}</p>}
            </div>

            {/* Bouton S'inscrire */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 disabled:from-gray-600 disabled:to-gray-500 text-black font-semibold py-3 rounded-lg transition shadow-lg"
            >
              {isLoading ? 'Inscription en cours...' : 'S\'inscrire'}
            </button>

            {/* Lien vers connexion */}
            <div className="text-center">
              <p className="text-gray-400 text-sm">
                Déjà un compte ?{' '}
                <button
                  type="button"
                  onClick={() => router.push('/client/connexion')}
                  className="text-amber-500 hover:text-amber-400 font-semibold transition"
                >
                  Se connecter
                </button>
              </p>
            </div>
          </form>

          {/* Footer liens */}
          <div className="mt-8 text-center text-gray-400 text-sm space-y-3">
            <div className="flex justify-center space-x-4">
              <a href="/conditions-generales" className="hover:text-amber-500 transition">Conditions</a>
              <a href="/politique-confidentialite" className="hover:text-amber-500 transition">Politique</a>
              <a href="/aide" className="hover:text-amber-500 transition">Aide</a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}