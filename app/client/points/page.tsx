'use client';

import { ArrowLeft, Star, Gift, TrendingUp, Zap } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function PointsPage() {
  const router = useRouter();

  const pointsTotal = 2450;
  const pointsNiveau = 'Or';
  
  const transactions = [
    { id: 1, date: '15/09/2026', description: 'Réservation BMW 320i', points: '+150', type: 'gain' },
    { id: 2, date: '10/09/2026', description: 'Réservation Mercedes C200', points: '+120', type: 'gain' },
    { id: 3, date: '01/09/2026', description: 'Bonus bienvenue', points: '+300', type: 'bonus' },
    { id: 4, date: '20/08/2026', description: 'Réduction appliquée', points: '-50', type: 'utilisé' },
  ];

  const avantages = [
    { titre: 'Réductions', description: 'Jusqu\'à 15% de réduction', icon: '🎁' },
    { titre: 'Accès VIP', description: 'Priorité sur les voitures premium', icon: '⭐' },
    { titre: 'Upgrades gratuits', description: 'Améliorations de véhicules', icon: '🚗' },
    { titre: 'Support prioritaire', description: 'Support client 24/7', icon: '📞' },
  ];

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
          <h1 className="text-2xl font-light text-amber-500">Programme Twiza Points</h1>
          <div></div>
        </div>
      </nav>

      <div className="py-12 px-6">
        <div className="max-w-6xl mx-auto space-y-8">
          {/* Solde Points */}
          <div className="bg-gradient-to-br from-amber-900/30 to-amber-800/10 border border-amber-500/30 rounded-2xl p-8">
            <div className="grid grid-cols-3 gap-6">
              <div className="text-center">
                <Star className="mx-auto text-amber-500 mb-2" size={32} />
                <p className="text-gray-400 text-sm mb-2">Points Actuels</p>
                <p className="text-4xl font-light text-amber-500">{pointsTotal}</p>
              </div>
              <div className="text-center border-l border-r border-amber-500/20">
                <Zap className="mx-auto text-amber-500 mb-2" size={32} />
                <p className="text-gray-400 text-sm mb-2">Niveau</p>
                <p className="text-3xl font-light text-amber-400">{pointsNiveau}</p>
              </div>
              <div className="text-center">
                <TrendingUp className="mx-auto text-amber-500 mb-2" size={32} />
                <p className="text-gray-400 text-sm mb-2">Points jusqu'au Platinum</p>
                <p className="text-2xl font-light text-amber-500">+550</p>
              </div>
            </div>

            {/* Barre de progression */}
            <div className="mt-8">
              <div className="flex justify-between text-sm text-gray-400 mb-2">
                <span>Niveau Or</span>
                <span>Niveau Platinum</span>
              </div>
              <div className="w-full bg-gray-800 rounded-full h-2">
                <div className="bg-gradient-to-r from-amber-600 to-amber-500 h-2 rounded-full" style={{ width: '80%' }}></div>
              </div>
            </div>
          </div>

          {/* Avantages */}
          <div>
            <h2 className="text-2xl font-light mb-6">Vos avantages Or</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {avantages.map((avantage, idx) => (
                <div key={idx} className="bg-gradient-to-br from-gray-900 to-gray-950 border border-amber-500/20 rounded-xl p-6 text-center hover:border-amber-500/50 transition">
                  <div className="text-4xl mb-3">{avantage.icon}</div>
                  <h3 className="font-semibold text-amber-500 mb-2">{avantage.titre}</h3>
                  <p className="text-sm text-gray-400">{avantage.description}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Historique */}
          <div>
            <h2 className="text-2xl font-light mb-6">Historique des points</h2>
            <div className="space-y-2">
              {transactions.map((tx) => (
                <div key={tx.id} className="bg-gradient-to-br from-gray-900 to-gray-950 border border-amber-500/10 rounded-lg p-4 flex items-center justify-between hover:border-amber-500/30 transition">
                  <div>
                    <p className="text-white">{tx.description}</p>
                    <p className="text-sm text-gray-400">{tx.date}</p>
                  </div>
                  <div className={`font-semibold ${tx.type === 'gain' || tx.type === 'bonus' ? 'text-green-400' : 'text-orange-400'}`}>
                    {tx.points}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}