'use client';

import { ArrowLeft, MapPin, LogOut } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabaseClient';

interface Booking {
  id: string;
  agency_name: string;
  start_date: string;
  end_date: string;
  total_price: number;
  status: string;
}

const STATUS_LABEL: Record<string, string> = {
  pending: 'En attente',
  confirmed: 'Confirm\u00e9e',
  cancelled: 'Annul\u00e9e',
};

export default function MonComptePage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState('profil');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');

  const [bookings, setBookings] = useState<Booking[]>([]);

  const loadData = useCallback(async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      router.push('/client/connexion');
      return;
    }
    setEmail(user.email ?? '');

    const { data: clientData } = await supabase
      .from('clients')
      .select('name, phone, address')
      .eq('id', user.id)
      .maybeSingle();
    if (clientData) {
      setName(clientData.name ?? '');
      setPhone(clientData.phone ?? '');
      setAddress(clientData.address ?? '');
    }

    const { data: bookingData } = await supabase.rpc('my_bookings');
    setBookings((bookingData as Booking[]) ?? []);

    setLoading(false);
  }, [router]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  async function handleSaveProfile() {
    setSaving(true);
    setSaved(false);
    setError('');

    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    const { error: updateError } = await supabase
      .from('clients')
      .update({ name, phone, address })
      .eq('id', user.id);

    setSaving(false);
    if (updateError) {
      setError(updateError.message);
    } else {
      setSaved(true);
    }
  }

  async function handleLogout() {
    if (confirm('&Ecirc;tes-vous s&ucirc;r de vouloir vous d&eacute;connecter ?')) {
      await supabase.auth.signOut();
      router.push('/client/connexion');
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 text-white flex items-center justify-center">
        <p className="text-gray-400">Chargement...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 text-white">
      <nav className="border-b border-amber-500/10 py-6 px-6 bg-slate-950/80 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <button
            onClick={() => router.push('/client/tableau-de-bord')}
            className="flex items-center space-x-2 text-amber-500 hover:text-amber-400 transition"
          >
            <ArrowLeft size={20} />
            <span className="font-light">Retour Dashboard</span>
          </button>
          <h1 className="text-2xl font-light text-amber-500">
            Mon Compte{name ? ` \u2014 ${name}` : ''}
          </h1>
          <div></div>
        </div>
      </nav>

      <div className="py-12 px-6">
        <div className="max-w-4xl mx-auto">
          <div className="flex space-x-4 mb-8 border-b border-amber-500/20 overflow-x-auto">
            <button
              onClick={() => setActiveTab('profil')}
              className={`pb-4 px-4 font-light transition whitespace-nowrap ${
                activeTab === 'profil'
                  ? 'text-amber-500 border-b-2 border-amber-500'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              Profil
            </button>
            <button
              onClick={() => setActiveTab('historique')}
              className={`pb-4 px-4 font-light transition whitespace-nowrap ${
                activeTab === 'historique'
                  ? 'text-amber-500 border-b-2 border-amber-500'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              Historique
            </button>
            <button
              onClick={() => setActiveTab('securite')}
              className={`pb-4 px-4 font-light transition whitespace-nowrap ${
                activeTab === 'securite'
                  ? 'text-amber-500 border-b-2 border-amber-500'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              S&eacute;curit&eacute;
            </button>
          </div>

          {activeTab === 'profil' && (
            <div className="bg-gradient-to-br from-gray-900 to-gray-950 border border-amber-500/20 rounded-2xl p-8">
              <h2 className="text-2xl font-light mb-8">Informations Personnelles</h2>
              <div className="space-y-6">
                <div>
                  <label className="block text-sm text-amber-500 mb-3 font-light">NOM</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-gray-800/50 border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="block text-sm text-amber-500 mb-3 font-light">EMAIL</label>
                  <input
                    type="email"
                    value={email}
                    disabled
                    className="w-full bg-gray-800/30 border border-gray-700 rounded-lg px-4 py-3 text-gray-400"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    L'email de connexion ne peut pas &ecirc;tre modifi&eacute; ici.
                  </p>
                </div>
                <div>
                  <label className="block text-sm text-amber-500 mb-3 font-light">T&Eacute;L&Eacute;PHONE</label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full bg-gray-800/50 border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="block text-sm text-amber-500 mb-3 font-light">ADRESSE</label>
                  <input
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="T&eacute;mara, Rabat-Sal&eacute;-T&eacute;mara"
                    className="w-full bg-gray-800/50 border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
                {error && <p className="text-red-400 text-sm">{error}</p>}
                {saved && <p className="text-green-400 text-sm">Profil sauvegard&eacute; !</p>}
                <button
                  onClick={handleSaveProfile}
                  disabled={saving}
                  className="w-full bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-black font-semibold py-3 rounded-lg transition mt-8 disabled:opacity-50"
                >
                  {saving ? 'Sauvegarde...' : 'Sauvegarder'}
                </button>
              </div>
            </div>
          )}

          {activeTab === 'historique' && (
            <div className="space-y-4">
              <h2 className="text-2xl font-light mb-6">Vos r&eacute;servations</h2>
              {bookings.length === 0 ? (
                <p className="text-gray-400">Aucune r&eacute;servation pour le moment.</p>
              ) : (
                bookings.map((b) => (
                  <div
                    key={b.id}
                    className="bg-gradient-to-br from-gray-900 to-gray-950 border border-amber-500/20 rounded-xl p-6"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-lg font-semibold text-amber-500 flex items-center gap-2">
                          <MapPin size={16} />
                          {b.agency_name}
                        </h3>
                        <p className="text-gray-400 text-sm">
                          {b.start_date} &rarr; {b.end_date}
                        </p>
                        <p className="text-amber-500 font-semibold mt-2">
                          {Number(b.total_price).toLocaleString('fr-FR')} MAD
                        </p>
                      </div>
                      <div className="flex flex-col items-end space-y-2">
                        <span
                          className={`px-3 py-1 rounded text-xs font-light ${
                            b.status === 'confirmed'
                              ? 'bg-green-500/20 text-green-400'
                              : b.status === 'cancelled'
                              ? 'bg-red-500/20 text-red-400'
                              : 'bg-amber-500/20 text-amber-400'
                          }`}
                        >
                          {STATUS_LABEL[b.status] ?? b.status}
                        </span>
                        {b.status === 'confirmed' && (
                          <button
                            onClick={() => router.push(`/avis/${b.id}`)}
                            className="text-amber-500 hover:text-amber-400 text-sm"
                          >
                            Laisser un avis
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {activeTab === 'securite' && (
            <div className="space-y-6">
              <button
                onClick={handleLogout}
                className="w-full bg-gradient-to-r from-red-900/50 to-red-800/50 hover:from-red-900 hover:to-red-800 border border-red-500/30 text-red-400 hover:text-red-300 font-semibold py-3 rounded-lg transition flex items-center justify-center space-x-2"
              >
                <LogOut size={20} />
                <span>D&eacute;connexion</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
