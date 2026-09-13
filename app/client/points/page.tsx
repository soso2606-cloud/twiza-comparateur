'use client';

import { ArrowLeft, Gift } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabaseClient';

interface PointsRow {
  total_points: number;
  booking_id: string;
  agency_name: string;
  points: number;
  earned_at: string;
}

export default function PointsPage() {
  const router = useRouter();
  const [rows, setRows] = useState<PointsRow[]>([]);
  const [loading, setLoading] = useState(true);

  const loadPoints = useCallback(async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      router.push('/client/connexion');
      return;
    }
    const { data } = await supabase.rpc('my_points_summary');
    setRows((data as PointsRow[]) ?? []);
    setLoading(false);
  }, [router]);

  useEffect(() => {
    loadPoints();
  }, [loadPoints]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 text-white flex items-center justify-center">
        <p className="text-gray-400">Chargement...</p>
      </div>
    );
  }

  const totalPoints = rows[0]?.total_points ?? 0;

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 text-white">
      <nav className="border-b border-amber-500/10 py-6 px-6 bg-slate-950/80 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <button
            onClick={() => router.push('/client/tableau-de-bord')}
            className="flex items-center space-x-2 text-amber-500 hover:text-amber-400 transition"
          >
            <ArrowLeft size={20} />
            <span className="font-light">Retour</span>
          </button>
          <h1 className="text-2xl font-light text-amber-500">Mes points</h1>
          <div className="w-20"></div>
        </div>
      </nav>

      <div className="py-12 px-6">
        <div className="max-w-3xl mx-auto">
          <div className="bg-gradient-to-r from-amber-500 to-amber-400 rounded-2xl p-8 mb-10 text-center">
            <Gift size={32} className="mx-auto mb-2 text-black" />
            <p className="text-4xl font-bold text-black">{totalPoints}</p>
            <p className="text-black/70 mt-1">points cumul&eacute;s</p>
            <p className="text-black/60 text-sm mt-3">
              1 point gagn&eacute; tous les 10 MAD d&eacute;pens&eacute;s, sur vos
              r&eacute;servations confirm&eacute;es.
            </p>
          </div>

          <h2 className="text-xl font-light mb-4">Historique</h2>

          {rows.length === 0 ? (
            <div className="bg-gradient-to-br from-gray-900 to-gray-950 border border-amber-500/10 rounded-xl p-8 text-center">
              <p className="text-gray-400">
                Aucun point pour le moment. Vos points arrivent d&egrave;s
                qu'une agence confirme votre r&eacute;servation.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {rows.map((r) => (
                <div
                  key={r.booking_id}
                  className="bg-gradient-to-br from-gray-900 to-gray-950 border border-amber-500/10 rounded-xl p-5 flex items-center justify-between"
                >
                  <div>
                    <p className="text-white font-medium">{r.agency_name}</p>
                    <p className="text-gray-500 text-sm">{r.earned_at}</p>
                  </div>
                  <span className="text-amber-500 font-semibold">+{r.points} pts</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
