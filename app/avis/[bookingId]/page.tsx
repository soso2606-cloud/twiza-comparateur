'use client';

import { useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { ArrowLeft, Star } from 'lucide-react';

export default function AvisPage() {
  const router = useRouter();
  const params = useParams();
  const bookingId = params?.bookingId ?? '1';

  const [activeTab, setActiveTab] = useState<'voiture' | 'agence'>('voiture');
  const [submitting, setSubmitting] = useState(false);

  // Avis Voiture
  const [avisVoiture, setAvisVoiture] = useState({
    note: 5,
    commentaire: '',
  });

  // Avis Agence
  const [avisAgence, setAvisAgence] = useState({
    note: 5,
    commentaire: '',
  });

  const handleSubmitVoiture = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    setTimeout(() => {
      alert('✅ Avis sur la voiture sauvegardé!');
      setAvisVoiture({ note: 5, commentaire: '' });
      setSubmitting(false);
    }, 1000);
  };

  const handleSubmitAgence = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    setTimeout(() => {
      alert('✅ Avis sur l\'agence sauvegardé!');
      setAvisAgence({ note: 5, commentaire: '' });
      setSubmitting(false);
    }, 1000);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 text-white">
      <nav className="border-b border-amber-500/10 py-6 px-6 bg-slate-950/80 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <button
            onClick={() => router.back()}
            className="flex items-center space-x-2 text-amber-500 hover:text-amber-400 transition"
          >
            <ArrowLeft size={20} />
            <span className="font-light">Retour</span>
          </button>
          <h1 className="text-2xl font-light text-amber-500">Laisser un avis</h1>
          <div></div>
        </div>
      </nav>

      <div className="py-12 px-6">
        <div className="max-w-2xl mx-auto">
          <div className="flex space-x-4 mb-8 border-b border-amber-500/20">
            <button
              onClick={() => setActiveTab('voiture')}
              className={`pb-4 px-4 font-light transition ${
                activeTab === 'voiture'
                  ? 'text-amber-500 border-b-2 border-amber-500'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              Avis sur la voiture
            </button>
            <button
              onClick={() => setActiveTab('agence')}
              className={`pb-4 px-4 font-light transition ${
                activeTab === 'agence'
                  ? 'text-amber-500 border-b-2 border-amber-500'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              Avis sur l'agence
            </button>
          </div>

          {activeTab === 'voiture' && (
            <div className="bg-gradient-to-br from-gray-900 to-gray-950 border border-amber-500/20 rounded-2xl p-8">
              <h2 className="text-2xl font-light mb-8">Comment s'est déroulée votre expérience avec la voiture?</h2>

              <form onSubmit={handleSubmitVoiture} className="space-y-8">
                <div>
                  <label className="block text-sm text-amber-500 mb-4 font-light">ÉTAT GÉNÉRAL DE LA VOITURE</label>
                  <div className="flex space-x-4">
                    {[1, 2, 3, 4, 5].map((num) => (
                      <button
                        key={num}
                        type="button"
                        onClick={() => setAvisVoiture({ ...avisVoiture, note: num })}
                        className={`transition ${
                          avisVoiture.note >= num
                            ? 'text-amber-400'
                            : 'text-gray-600 hover:text-amber-500'
                        }`}
                      >
                        <Star size={32} fill={avisVoiture.note >= num ? 'currentColor' : 'none'} />
                      </button>
                    ))}
                  </div>
                  <p className="text-gray-400 text-sm mt-2">Note: {avisVoiture.note}/5</p>
                </div>

                <div className="bg-gray-800/30 rounded-lg p-4 space-y-3 text-sm text-gray-300">
                  <p>✓ État général et propreté</p>
                  <p>✓ Confort et équipements</p>
                  <p>✓ Kilométrage et consommation</p>
                  <p>✓ Problèmes techniques</p>
                </div>

                <div>
                  <label className="block text-sm text-amber-500 mb-3 font-light">COMMENTAIRE (facultatif)</label>
                  <textarea
                    value={avisVoiture.commentaire}
                    onChange={(e) => setAvisVoiture({ ...avisVoiture, commentaire: e.target.value })}
                    placeholder="Partagez votre expérience..."
                    className="w-full bg-gray-800/50 border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-amber-500 resize-none h-32"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-black font-semibold py-3 rounded-lg transition disabled:opacity-50"
                >
                  {submitting ? 'Envoi en cours...' : 'Valider mon avis'}
                </button>
              </form>
            </div>
          )}

          {activeTab === 'agence' && (
            <div className="bg-gradient-to-br from-gray-900 to-gray-950 border border-amber-500/20 rounded-2xl p-8">
              <h2 className="text-2xl font-light mb-8">Comment s'est déroulée votre expérience avec l'agence?</h2>

              <form onSubmit={handleSubmitAgence} className="space-y-8">
                <div>
                  <label className="block text-sm text-amber-500 mb-4 font-light">ÉVALUATION DE L'AGENCE</label>
                  <div className="flex space-x-4">
                    {[1, 2, 3, 4, 5].map((num) => (
                      <button
                        key={num}
                        type="button"
                        onClick={() => setAvisAgence({ ...avisAgence, note: num })}
                        className={`transition ${
                          avisAgence.note >= num
                            ? 'text-amber-400'
                            : 'text-gray-600 hover:text-amber-500'
                        }`}
                      >
                        <Star size={32} fill={avisAgence.note >= num ? 'currentColor' : 'none'} />
                      </button>
                    ))}
                  </div>
                  <p className="text-gray-400 text-sm mt-2">Note: {avisAgence.note}/5</p>
                </div>

                <div className="bg-gray-800/30 rounded-lg p-4 space-y-3 text-sm text-gray-300">
                  <p>✓ Accueil et disponibilité</p>
                  <p>✓ Professionnalisme du propriétaire</p>
                  <p>✓ Respect des horaires</p>
                  <p>✓ Attitude générale et service</p>
                </div>

                <div>
                  <label className="block text-sm text-amber-500 mb-3 font-light">COMMENTAIRE (facultatif)</label>
                  <textarea
                    value={avisAgence.commentaire}
                    onChange={(e) => setAvisAgence({ ...avisAgence, commentaire: e.target.value })}
                    placeholder="Partagez votre expérience..."
                    className="w-full bg-gray-800/50 border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-amber-500 resize-none h-32"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-black font-semibold py-3 rounded-lg transition disabled:opacity-50"
                >
                  {submitting ? 'Envoi en cours...' : 'Valider mon avis'}
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}