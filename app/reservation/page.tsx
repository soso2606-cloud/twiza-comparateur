'use client';

import { useEffect, useState, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { ArrowLeft, MapPin, Calendar, DollarSign, User, Phone, Mail } from 'lucide-react';

interface Vehicle {
  id: number;
  ville: string;
  voiture: string;
  agence: string;
  prix: string;
}

// Mock data de voitures
const MOCK_VEHICLES: { [key: string]: Vehicle } = {
  '1': { id: 1, ville: 'Casablanca', voiture: 'BMW 320i', agence: 'Premium Cars', prix: '2500 DH' },
  '2': { id: 2, ville: 'Casablanca', voiture: 'Mercedes C200', agence: 'Luxury Rent', prix: '3000 DH' },
  '3': { id: 3, ville: 'Casablanca', voiture: 'Audi A4', agence: 'Elite Rental', prix: '2800 DH' },
  '4': { id: 4, ville: 'Tangier', voiture: 'BMW X5', agence: 'Premium Cars', prix: '3500 DH' },
  '5': { id: 5, ville: 'Rabat', voiture: 'Toyota Corolla', agence: 'Economy Cars', prix: '800 DH' },
};

function ReservationContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const carId = searchParams.get('carId') ?? '1';
  const [vehicle, setVehicle] = useState<Vehicle | null>(null);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({
    nom: 'Clean',
    email: 'clean@twiza.ma',
    telephone: '+212 6XX XXX XXX',
    dateDepart: '',
    dateRetour: '',
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    // Charger la voiture depuis les mock data
    const car = MOCK_VEHICLES[carId];
    if (car) {
      setVehicle(car);
    }
    setLoading(false);
  }, [carId]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleReserve = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.dateDepart || !formData.dateRetour) {
      alert('Veuillez remplir les dates');
      return;
    }

    setSubmitting(true);
    
    // Simuler l'envoi
    setTimeout(() => {
      alert('✅ Réservation envoyée à l\'agence!');
      router.push('/client/tableau-de-bord');
    }, 1000);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 text-white flex items-center justify-center">
        <div className="text-2xl">Chargement...</div>
      </div>
    );
  }

  if (!vehicle) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 text-white flex items-center justify-center">
        <div className="text-2xl">Voiture non trouvée</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 text-white">
      {/* Nav */}
      <nav className="border-b border-amber-500/10 py-6 px-6 bg-slate-950/80 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <button
            onClick={() => router.back()}
            className="flex items-center space-x-2 text-amber-500 hover:text-amber-400 transition"
          >
            <ArrowLeft size={20} />
            <span className="font-light">Retour</span>
          </button>
          <h1 className="text-2xl font-light text-amber-500">Réservation</h1>
          <div></div>
        </div>
      </nav>

      <div className="py-12 px-6">
        <div className="max-w-4xl mx-auto">
          {/* Détails voiture */}
          <div className="bg-gradient-to-br from-gray-900 to-gray-950 border border-amber-500/20 rounded-2xl p-8 mb-8">
            <div className="grid grid-cols-2 gap-8">
              {/* Gauche - Infos voiture */}
              <div>
                <h2 className="text-3xl font-light text-amber-500 mb-6">{vehicle.voiture}</h2>
                
                <div className="space-y-4">
                  <div className="flex items-center space-x-3">
                    <MapPin size={20} className="text-amber-500" />
                    <div>
                      <p className="text-sm text-gray-400">Ville</p>
                      <p className="text-white">{vehicle.ville}</p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-3">
                    <User size={20} className="text-amber-500" />
                    <div>
                      <p className="text-sm text-gray-400">Agence</p>
                      <p className="text-white">{vehicle.agence}</p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-3">
                    <DollarSign size={20} className="text-amber-500" />
                    <div>
                      <p className="text-sm text-gray-400">Prix par jour</p>
                      <p className="text-white text-lg font-semibold">{vehicle.prix}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Droite - Formulaire */}
              <div className="bg-gray-800/30 rounded-xl p-6 border border-amber-500/10">
                <h3 className="text-lg font-light text-amber-500 mb-6">Vos informations</h3>
                
                <form onSubmit={handleReserve} className="space-y-4">
                  <div>
                    <label className="block text-sm text-gray-400 mb-2">Nom</label>
                    <div className="relative">
                      <User className="absolute left-3 top-3 text-amber-500/50 w-4 h-4" />
                      <input
                        type="text"
                        name="nom"
                        value={formData.nom}
                        onChange={handleChange}
                        className="w-full bg-gray-800 border border-gray-700 rounded-lg pl-10 pr-4 py-2 text-white focus:outline-none focus:border-amber-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm text-gray-400 mb-2">Email</label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-3 text-amber-500/50 w-4 h-4" />
                      <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        className="w-full bg-gray-800 border border-gray-700 rounded-lg pl-10 pr-4 py-2 text-white focus:outline-none focus:border-amber-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm text-gray-400 mb-2">Téléphone</label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-3 text-amber-500/50 w-4 h-4" />
                      <input
                        type="tel"
                        name="telephone"
                        value={formData.telephone}
                        onChange={handleChange}
                        className="w-full bg-gray-800 border border-gray-700 rounded-lg pl-10 pr-4 py-2 text-white focus:outline-none focus:border-amber-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm text-gray-400 mb-2">Départ</label>
                    <div className="relative">
                      <Calendar className="absolute left-3 top-3 text-amber-500/50 w-4 h-4" />
                      <input
                        type="datetime-local"
                        name="dateDepart"
                        value={formData.dateDepart}
                        onChange={handleChange}
                        className="w-full bg-gray-800 border border-gray-700 rounded-lg pl-10 pr-4 py-2 text-white focus:outline-none focus:border-amber-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm text-gray-400 mb-2">Retour</label>
                    <div className="relative">
                      <Calendar className="absolute left-3 top-3 text-amber-500/50 w-4 h-4" />
                      <input
                        type="datetime-local"
                        name="dateRetour"
                        value={formData.dateRetour}
                        onChange={handleChange}
                        className="w-full bg-gray-800 border border-gray-700 rounded-lg pl-10 pr-4 py-2 text-white focus:outline-none focus:border-amber-500"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-black font-semibold py-3 rounded-lg transition mt-6 disabled:opacity-50"
                  >
                    {submitting ? 'Envoi en cours...' : 'Réserver maintenant'}
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ReservationPage() {
  return (
    <Suspense fallback={<div>Chargement...</div>}>
      <ReservationContent />
    </Suspense>
  );
}