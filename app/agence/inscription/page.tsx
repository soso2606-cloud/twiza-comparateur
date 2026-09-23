'use client';

import { Building2, Mail, Lock, Phone, MapPin, Eye, EyeOff, ArrowLeft, CheckCircle } from 'lucide-react';
import { useState, FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabaseClient';

const CITIES = [
  'Casablanca',
  'Rabat',
  'Salé',
  'Témara',
  'Marrakech',
  'Fès',
  'Agadir',
  'Tanger',
  'Meknès',
  'Oujda',
];

export default function AgencyInscriptionPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [awaitingEmailConfirmation, setAwaitingEmailConfirmation] = useState(false);
  const [formData, setFormData] = useState({
    agencyName: '',
    email: '',
    phone: '',
    password: '',
    city: '',
    street: '',
    postalCode: '',
    vehicles: '',
    vehicleTypes: [] as string[],
    agreement: '',
  });
  const [loading, setLoading] = useState(false);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleVehicleTypeChange = (type: string) => {
    setFormData((prev) => ({
      ...prev,
      vehicleTypes: prev.vehicleTypes.includes(type)
        ? prev.vehicleTypes.filter((t) => t !== type)
        : [...prev.vehicleTypes, type],
    }));
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');

    if (step < 3) {
      setStep(step + 1);
      return;
    }

    setLoading(true);

    const { data, error: authError } = await supabase.auth.signUp({
      email: formData.email,
      password: formData.password,
    });

    if (authError) {
      setLoading(false);
      setError(authError.message);
      setStep(1);
      return;
    }

    if (!data.session) {
      // Pas de session active : Supabase attend une confirmation par
      // email avant de considerer le compte comme connecte. Impossible
      // de creer l'agence tant que ce n'est pas fait. On affiche un
      // ecran de succes dedie plutot que de laisser le formulaire visible.
      setLoading(false);
      setAwaitingEmailConfirmation(true);
      return;
    }

    if (data.user) {
      const { error: insertError } = await supabase.from('agencies').insert({
        owner_id: data.user.id,
        name: formData.agencyName,
        city: formData.city,
        phone: formData.phone,
        email: formData.email,
      });

      if (insertError) {
        setLoading(false);
        setError(insertError.message);
        return;
      }
    }

    setLoading(false);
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
            {awaitingEmailConfirmation ? (
              <div className="text-center py-6">
                <CheckCircle size={56} className="text-amber-500 mx-auto mb-6" />
                <h2 className="text-2xl font-light text-white mb-3">Compte cr&eacute;&eacute; !</h2>
                <p className="text-gray-400 mb-8">
                  V&eacute;rifiez votre bo&icirc;te mail et cliquez sur le lien de confirmation, puis
                  reconnectez-vous pour terminer la cr&eacute;ation de votre agence.
                </p>
                <button
                  onClick={() => router.push('/agence/connexion')}
                  className="w-full bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-black font-semibold py-3 rounded-lg transition shadow-lg"
                >
                  Aller &agrave; la connexion
                </button>
              </div>
            ) : (
              <>
            <div className="text-center mb-8">
              <h2 className="text-3xl font-light text-white mb-2">Rejoindre Twiza</h2>
              <p className="text-gray-400">Inscription agence partenaire</p>
            </div>

            <div className="flex justify-between mb-8">
              {[1, 2, 3].map((s) => (
                <div key={s} className="flex flex-col items-center flex-1">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold transition ${
                      step >= s ? 'bg-amber-500 text-black' : 'bg-gray-700 text-gray-400'
                    }`}
                  >
                    {step > s ? <CheckCircle size={24} /> : s}
                  </div>
                  <div className="text-xs text-gray-400 mt-2">
                    {s === 1 && 'Infos'}
                    {s === 2 && 'Adresse'}
                    {s === 3 && 'Flotte'}
                  </div>
                </div>
              ))}
            </div>

            {error && (
              <div className="bg-red-500/10 border border-red-500/30 rounded-lg px-4 py-3 mb-6 text-red-400 text-sm">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              {step === 1 && (
                <>
                  <div>
                    <label className="block text-sm text-amber-500 mb-3">Nom de l'agence</label>
                    <div className="relative">
                      <Building2 className="absolute left-4 top-3.5 text-amber-500/50 w-5 h-5" />
                      <input
                        type="text"
                        name="agencyName"
                        value={formData.agencyName}
                        onChange={handleInputChange}
                        placeholder="Votre agence"
                        className="w-full bg-gray-800/50 border border-gray-700 rounded-lg pl-12 pr-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-amber-500 transition"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm text-amber-500 mb-3">Email</label>
                    <div className="relative">
                      <Mail className="absolute left-4 top-3.5 text-amber-500/50 w-5 h-5" />
                      <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        placeholder="agence@example.com"
                        className="w-full bg-gray-800/50 border border-gray-700 rounded-lg pl-12 pr-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-amber-500 transition"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm text-amber-500 mb-3">T&eacute;l&eacute;phone</label>
                    <div className="relative">
                      <Phone className="absolute left-4 top-3.5 text-amber-500/50 w-5 h-5" />
                      <input
                        type="tel"
                        name="phone"
                        value={formData.phone}
                        onChange={handleInputChange}
                        placeholder="+212 6XX XXX XXX"
                        className="w-full bg-gray-800/50 border border-gray-700 rounded-lg pl-12 pr-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-amber-500 transition"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm text-amber-500 mb-3">Mot de passe</label>
                    <div className="relative">
                      <Lock className="absolute left-4 top-3.5 text-amber-500/50 w-5 h-5" />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        name="password"
                        value={formData.password}
                        onChange={handleInputChange}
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
                </>
              )}

              {step === 2 && (
                <>
                  <div>
                    <label className="block text-sm text-amber-500 mb-3">Ville</label>
                    <div className="relative">
                      <MapPin className="absolute left-4 top-3.5 text-amber-500/50 w-5 h-5 pointer-events-none" />
                      <select
                        name="city"
                        value={formData.city}
                        onChange={handleInputChange}
                        className="w-full bg-gray-800/50 border border-gray-700 rounded-lg pl-12 pr-4 py-3 text-white focus:outline-none focus:border-amber-500 transition appearance-none"
                      >
                        <option value="" disabled>
                          S&eacute;lectionner une ville
                        </option>
                        {CITIES.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm text-amber-500 mb-3">Rue</label>
                    <input
                      type="text"
                      name="street"
                      value={formData.street}
                      onChange={handleInputChange}
                      placeholder="123, Boulevard Mohammed V"
                      className="w-full bg-gray-800/50 border border-gray-700 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-amber-500 transition"
                    />
                  </div>

                  <div>
                    <label className="block text-sm text-amber-500 mb-3">Code postal</label>
                    <input
                      type="text"
                      name="postalCode"
                      value={formData.postalCode}
                      onChange={handleInputChange}
                      placeholder="20000"
                      className="w-full bg-gray-800/50 border border-gray-700 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-amber-500 transition"
                    />
                  </div>
                </>
              )}

              {step === 3 && (
                <>
                  <div>
                    <label className="block text-sm text-amber-500 mb-3">Nombre de v&eacute;hicules</label>
                    <input
                      type="number"
                      name="vehicles"
                      value={formData.vehicles}
                      onChange={handleInputChange}
                      placeholder="5"
                      className="w-full bg-gray-800/50 border border-gray-700 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-amber-500 transition"
                    />
                  </div>

                  <div>
                    <label className="block text-sm text-amber-500 mb-3">Types de v&eacute;hicules</label>
                    <div className="space-y-2">
                      {['Berline', 'SUV', 'Monospace', 'Utilitaire'].map((type) => (
                        <label
                          key={type}
                          className="flex items-center space-x-2 text-gray-400 hover:text-white cursor-pointer"
                        >
                          <input
                            type="checkbox"
                            checked={formData.vehicleTypes.includes(type)}
                            onChange={() => handleVehicleTypeChange(type)}
                            className="w-4 h-4 rounded bg-gray-700 border-gray-600"
                          />
                          <span>{type}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm text-amber-500 mb-3">Agr&eacute;ment</label>
                    <input
                      type="text"
                      name="agreement"
                      value={formData.agreement}
                      onChange={handleInputChange}
                      placeholder="Num&eacute;ro d'agr&eacute;ment"
                      className="w-full bg-gray-800/50 border border-gray-700 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-amber-500 transition"
                    />
                  </div>
                </>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 disabled:from-gray-600 disabled:to-gray-500 text-black font-semibold py-3 rounded-lg transition shadow-lg"
              >
                {loading ? 'Inscription...' : step < 3 ? 'Suivant' : 'Terminer'}
              </button>

              {step > 1 && (
                <button
                  type="button"
                  onClick={() => setStep(step - 1)}
                  className="w-full text-amber-500 hover:text-amber-400 font-semibold py-3 transition"
                >
                  Retour
                </button>
              )}
            </form>
              </>
            )}
          </div>
        </div>
      </div>

      <footer className="bg-gray-950 border-t border-amber-900/30 py-6 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center text-gray-400 text-sm space-y-2">
            <p>&copy; 2026 Twiza Mobility. Tous droits r&eacute;serv&eacute;s.</p>
            <div className="flex justify-center space-x-6 text-xs">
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
      </footer>
    </div>
  );
}
