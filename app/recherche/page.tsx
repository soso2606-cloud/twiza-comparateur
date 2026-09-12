'use client';

import { MapPin, Calendar, Users, ChevronRight, Heart, Star } from 'lucide-react';
import { useState, FormEvent } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';

interface Vehicle {
  id: number;
  name: string;
  model: string;
  year: number;
  type: string;
  fuel: string;
  seats: number;
  transmission: string;
  image: string;
  agence: string;
  price: number;
  totalPrice: number;
  rating: number;
  reviews: number;
}

const VEHICLES_DATA: { [key: string]: Vehicle[] } = {
  casablanca: [
    {
      id: 1,
      name: 'BMW 320i',
      model: 'Berline',
      year: 2023,
      type: 'Berline',
      fuel: 'Essence',
      seats: 5,
      transmission: 'Automatique',
      image: 'https://via.placeholder.com/400x300?text=BMW+320i',
      agence: 'Premium Cars',
      price: 350,
      totalPrice: 700,
      rating: 4.8,
      reviews: 45,
    },
    {
      id: 2,
      name: 'Mercedes-Benz C-Class',
      model: 'Berline',
      year: 2024,
      type: 'Berline',
      fuel: 'Essence',
      seats: 5,
      transmission: 'Automatique',
      image: 'https://via.placeholder.com/400x300?text=Mercedes+C-Class',
      agence: 'Luxury Rent',
      price: 450,
      totalPrice: 900,
      rating: 4.9,
      reviews: 62,
    },
    {
      id: 3,
      name: 'Toyota Corolla',
      model: 'Berline',
      year: 2022,
      type: 'Berline',
      fuel: 'Essence',
      seats: 5,
      transmission: 'Manuelle',
      image: 'https://via.placeholder.com/400x300?text=Toyota+Corolla',
      agence: 'Eco Rent',
      price: 200,
      totalPrice: 400,
      rating: 4.6,
      reviews: 128,
    },
    {
      id: 100,
      name: 'Tesla Model 3',
      model: 'Berline',
      year: 2024,
      type: 'Berline',
      fuel: 'Électrique',
      seats: 5,
      transmission: 'Automatique',
      image: 'https://via.placeholder.com/400x300?text=Tesla+Model+3',
      agence: 'Green Mobility',
      price: 380,
      totalPrice: 760,
      rating: 4.9,
      reviews: 88,
    },
    {
      id: 101,
      name: 'Nissan Leaf',
      model: 'Berline',
      year: 2023,
      type: 'Berline',
      fuel: 'Électrique',
      seats: 5,
      transmission: 'Automatique',
      image: 'https://via.placeholder.com/400x300?text=Nissan+Leaf',
      agence: 'Eco Rent',
      price: 250,
      totalPrice: 500,
      rating: 4.7,
      reviews: 54,
    },
  ],
  fes: [
    {
      id: 4,
      name: 'Peugeot 3008',
      model: 'SUV',
      year: 2023,
      type: 'SUV',
      fuel: 'Diesel',
      seats: 5,
      transmission: 'Automatique',
      image: 'https://via.placeholder.com/400x300?text=Peugeot+3008',
      agence: 'Classic Rent',
      price: 320,
      totalPrice: 640,
      rating: 4.7,
      reviews: 38,
    },
    {
      id: 5,
      name: 'Honda CR-V',
      model: 'SUV',
      year: 2023,
      type: 'SUV',
      fuel: 'Essence',
      seats: 5,
      transmission: 'Automatique',
      image: 'https://via.placeholder.com/400x300?text=Honda+CR-V',
      agence: 'Adventure Cars',
      price: 380,
      totalPrice: 760,
      rating: 4.8,
      reviews: 51,
    },
    {
      id: 102,
      name: 'BMW i3',
      model: 'Berline',
      year: 2023,
      type: 'Berline',
      fuel: 'Électrique',
      seats: 4,
      transmission: 'Automatique',
      image: 'https://via.placeholder.com/400x300?text=BMW+i3',
      agence: 'Premium Cars',
      price: 300,
      totalPrice: 600,
      rating: 4.8,
      reviews: 41,
    },
  ],
  marrakech: [
    {
      id: 6,
      name: 'Renault Clio',
      model: 'Berline',
      year: 2022,
      type: 'Berline',
      fuel: 'Essence',
      seats: 5,
      transmission: 'Manuelle',
      image: 'https://via.placeholder.com/400x300?text=Renault+Clio',
      agence: 'Budget Cars',
      price: 180,
      totalPrice: 360,
      rating: 4.5,
      reviews: 92,
    },
    {
      id: 7,
      name: 'Dacia Sandero',
      model: 'Berline',
      year: 2022,
      type: 'Berline',
      fuel: 'Essence',
      seats: 5,
      transmission: 'Manuelle',
      image: 'https://via.placeholder.com/400x300?text=Dacia+Sandero',
      agence: 'Economy Rent',
      price: 150,
      totalPrice: 300,
      rating: 4.3,
      reviews: 156,
    },
    {
      id: 8,
      name: 'Toyota Prius',
      model: 'Berline',
      year: 2023,
      type: 'Berline',
      fuel: 'Hybride',
      seats: 5,
      transmission: 'Automatique',
      image: 'https://via.placeholder.com/400x300?text=Toyota+Prius',
      agence: 'Eco Rent',
      price: 220,
      totalPrice: 440,
      rating: 4.7,
      reviews: 74,
    },
    {
      id: 103,
      name: 'Renault Zoe',
      model: 'Berline',
      year: 2023,
      type: 'Berline',
      fuel: 'Électrique',
      seats: 5,
      transmission: 'Automatique',
      image: 'https://via.placeholder.com/400x300?text=Renault+Zoe',
      agence: 'Green Mobility',
      price: 200,
      totalPrice: 400,
      rating: 4.6,
      reviews: 67,
    },
  ],
  agadir: [
    {
      id: 9,
      name: 'Nissan Qashqai',
      model: 'SUV',
      year: 2023,
      type: 'SUV',
      fuel: 'Essence',
      seats: 5,
      transmission: 'Automatique',
      image: 'https://via.placeholder.com/400x300?text=Nissan+Qashqai',
      agence: 'Sunny Cars',
      price: 300,
      totalPrice: 600,
      rating: 4.6,
      reviews: 43,
    },
    {
      id: 10,
      name: 'Volkswagen Golf',
      model: 'Berline',
      year: 2022,
      type: 'Berline',
      fuel: 'Essence',
      seats: 5,
      transmission: 'Manuelle',
      image: 'https://via.placeholder.com/400x300?text=VW+Golf',
      agence: 'Premium Cars',
      price: 260,
      totalPrice: 520,
      rating: 4.7,
      reviews: 67,
    },
    {
      id: 104,
      name: 'Tesla Model Y',
      model: 'SUV',
      year: 2024,
      type: 'SUV',
      fuel: 'Électrique',
      seats: 5,
      transmission: 'Automatique',
      image: 'https://via.placeholder.com/400x300?text=Tesla+Model+Y',
      agence: 'Green Mobility',
      price: 450,
      totalPrice: 900,
      rating: 4.9,
      reviews: 72,
    },
  ],
  tanger: [
    {
      id: 11,
      name: 'BMW 3 Series',
      model: 'Berline',
      year: 2023,
      type: 'Berline',
      fuel: 'Essence',
      seats: 5,
      transmission: 'Automatique',
      image: 'https://via.placeholder.com/400x300?text=BMW+3+Series',
      agence: 'Premium Cars',
      price: 400,
      totalPrice: 800,
      rating: 4.9,
      reviews: 55,
    },
    {
      id: 12,
      name: 'Hyundai Santa Fe',
      model: 'SUV',
      year: 2023,
      type: 'SUV',
      fuel: 'Diesel',
      seats: 7,
      transmission: 'Automatique',
      image: 'https://via.placeholder.com/400x300?text=Hyundai+Santa+Fe',
      agence: 'Family Cars',
      price: 340,
      totalPrice: 680,
      rating: 4.7,
      reviews: 38,
    },
    {
      id: 105,
      name: 'Hyundai Ioniq Electric',
      model: 'Berline',
      year: 2023,
      type: 'Berline',
      fuel: 'Électrique',
      seats: 5,
      transmission: 'Automatique',
      image: 'https://via.placeholder.com/400x300?text=Hyundai+Ioniq',
      agence: 'Eco Rent',
      price: 280,
      totalPrice: 560,
      rating: 4.8,
      reviews: 44,
    },
  ],
  rabat: [
    {
      id: 13,
      name: 'Audi A4',
      model: 'Berline',
      year: 2023,
      type: 'Berline',
      fuel: 'Essence',
      seats: 5,
      transmission: 'Automatique',
      image: 'https://via.placeholder.com/400x300?text=Audi+A4',
      agence: 'Luxury Rent',
      price: 420,
      totalPrice: 840,
      rating: 4.8,
      reviews: 49,
    },
    {
      id: 14,
      name: 'Skoda Octavia',
      model: 'Berline',
      year: 2022,
      type: 'Berline',
      fuel: 'Essence',
      seats: 5,
      transmission: 'Automatique',
      image: 'https://via.placeholder.com/400x300?text=Skoda+Octavia',
      agence: 'Classic Rent',
      price: 280,
      totalPrice: 560,
      rating: 4.6,
      reviews: 41,
    },
    {
      id: 106,
      name: 'Audi e-tron',
      model: 'SUV',
      year: 2024,
      type: 'SUV',
      fuel: 'Électrique',
      seats: 5,
      transmission: 'Automatique',
      image: 'https://via.placeholder.com/400x300?text=Audi+e-tron',
      agence: 'Premium Cars',
      price: 420,
      totalPrice: 840,
      rating: 4.9,
      reviews: 38,
    },
  ],
  meknes: [
    {
      id: 15,
      name: 'Hyundai i20',
      model: 'Berline',
      year: 2022,
      type: 'Berline',
      fuel: 'Essence',
      seats: 5,
      transmission: 'Manuelle',
      image: 'https://via.placeholder.com/400x300?text=Hyundai+i20',
      agence: 'Budget Cars',
      price: 170,
      totalPrice: 340,
      rating: 4.4,
      reviews: 83,
    },
    {
      id: 107,
      name: 'MG ZS EV',
      model: 'SUV',
      year: 2023,
      type: 'SUV',
      fuel: 'Électrique',
      seats: 5,
      transmission: 'Automatique',
      image: 'https://via.placeholder.com/400x300?text=MG+ZS+EV',
      agence: 'Green Mobility',
      price: 240,
      totalPrice: 480,
      rating: 4.5,
      reviews: 36,
    },
  ],
  oujda: [
    {
      id: 16,
      name: 'Mazda 3',
      model: 'Berline',
      year: 2023,
      type: 'Berline',
      fuel: 'Essence',
      seats: 5,
      transmission: 'Automatique',
      image: 'https://via.placeholder.com/400x300?text=Mazda+3',
      agence: 'Adventure Cars',
      price: 290,
      totalPrice: 580,
      rating: 4.7,
      reviews: 36,
    },
    {
      id: 108,
      name: 'BYD Yuan Plus',
      model: 'SUV',
      year: 2023,
      type: 'SUV',
      fuel: 'Électrique',
      seats: 5,
      transmission: 'Automatique',
      image: 'https://via.placeholder.com/400x300?text=BYD+Yuan+Plus',
      agence: 'Eco Rent',
      price: 260,
      totalPrice: 520,
      rating: 4.6,
      reviews: 31,
    },
  ],
};

export default function RecherchePage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [city, setCity] = useState(searchParams.get('city') || '');
  const [startDate, setStartDate] = useState(searchParams.get('pickup') || '');
  const [endDate, setEndDate] = useState(searchParams.get('return') || '');
  const [passengers, setPassengers] = useState(searchParams.get('passengers') || '1');
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [searched, setSearched] = useState(!!searchParams.get('city'));

  const handleSearch = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSearched(true);

    const cityKey = city.toLowerCase();
    const cityVehicles = VEHICLES_DATA[cityKey] || [];
    setVehicles(cityVehicles);
  };

  const cities = [
    'Casablanca',
    'Fès',
    'Rabat',
    'Marrakech',
    'Agadir',
    'Tanger',
    'Meknes',
    'Oujda',
    'Essaouira',
    'Tetouan',
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 text-white">
      {/* Header */}
      <nav className="border-b border-amber-500/10 py-6 px-6 bg-slate-950/80 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <button 
            onClick={() => router.push('/')}
            className="text-2xl font-light text-amber-500 hover:text-amber-400 transition"
          >
            Twiza Mobility
          </button>
          <div className="flex items-center space-x-6">
            <button
              onClick={() => router.push('/')}
              className="text-gray-400 hover:text-amber-500 transition"
            >
              Accueil
            </button>
            <button
              onClick={() => router.push('/aide')}
              className="text-gray-400 hover:text-amber-500 transition"
            >
              Aide
            </button>
          </div>
        </div>
      </nav>

      {/* Search Section */}
      <div className="max-w-7xl mx-auto px-6 py-12">
        <form onSubmit={handleSearch} className="bg-gradient-to-br from-gray-900 to-gray-950 border border-amber-500/20 rounded-2xl p-8 mb-12">
          <h2 className="text-2xl font-light mb-8">Rechercher une voiture</h2>

          <div className="grid grid-cols-1 md:grid-cols-5 gap-6 mb-8">
            <div>
              <label className="block text-sm text-amber-500 mb-3">Ville</label>
              <select
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full bg-gray-800/50 border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-amber-500 transition"
              >
                <option value="">Sélectionner une ville</option>
                {cities.map(c => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm text-amber-500 mb-3">Début</label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full bg-gray-800/50 border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-amber-500 transition"
              />
            </div>

            <div>
              <label className="block text-sm text-amber-500 mb-3">Fin</label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full bg-gray-800/50 border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-amber-500 transition"
              />
            </div>

            <div>
              <label className="block text-sm text-amber-500 mb-3">Passagers</label>
              <select
                value={passengers}
                onChange={(e) => setPassengers(e.target.value)}
                className="w-full bg-gray-800/50 border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-amber-500 transition"
              >
                <option value="1">1 passager</option>
                <option value="2">2 passagers</option>
                <option value="3">3 passagers</option>
                <option value="4">4 passagers</option>
                <option value="5">5 passagers</option>
              </select>
            </div>

            <div className="flex items-end">
              <button
                type="submit"
                className="w-full bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-black font-semibold py-3 rounded-lg transition"
              >
                Rechercher
              </button>
            </div>
          </div>
        </form>

        {/* Results */}
        {searched && (
          <div>
            <h2 className="text-3xl font-light mb-8">
              Voitures disponibles à {city}
            </h2>

            {vehicles.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {vehicles.map((vehicle) => (
                  <div
                    key={vehicle.id}
                    className="bg-gradient-to-br from-gray-900 to-gray-950 border border-amber-500/10 hover:border-amber-500/30 rounded-xl overflow-hidden transition group"
                  >
                    {/* Image */}
                    <div className="relative h-48 bg-gray-800 overflow-hidden">
                      <img
                        src={vehicle.image}
                        alt={vehicle.name}
                        className="w-full h-full object-cover group-hover:scale-110 transition duration-300"
                      />
                      <button className="absolute top-3 right-3 bg-black/50 hover:bg-black text-white p-2 rounded-full transition">
                        <Heart size={20} />
                      </button>
                    </div>

                    {/* Content */}
                    <div className="p-6">
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <h3 className="text-xl font-semibold text-white">{vehicle.name}</h3>
                          <p className="text-gray-400 text-sm">{vehicle.agence} · {vehicle.year}</p>
                        </div>
                        <span className={`text-xs font-semibold px-3 py-1 rounded-full ${
                          vehicle.fuel === 'Électrique'
                            ? 'bg-green-500/20 text-green-400'
                            : vehicle.fuel === 'Hybride'
                            ? 'bg-blue-500/20 text-blue-400'
                            : 'bg-amber-500/20 text-amber-400'
                        }`}>
                          {vehicle.type}
                        </span>
                      </div>

                      {/* Features */}
                      <div className="grid grid-cols-2 gap-2 mb-4 text-sm text-gray-400">
                        <div>• {vehicle.transmission}</div>
                        <div>• {vehicle.fuel}</div>
                        <div>• {vehicle.seats} places</div>
                        <div>• {vehicle.model}</div>
                      </div>

                      {/* Rating */}
                      <div className="flex items-center space-x-2 mb-4 pb-4 border-b border-gray-800">
                        <div className="flex items-center space-x-1">
                          {[...Array(5)].map((_, i) => (
                            <Star
                              key={i}
                              size={14}
                              className={i < Math.floor(vehicle.rating) ? 'text-amber-500 fill-current' : 'text-gray-600'}
                            />
                          ))}
                        </div>
                        <span className="text-sm text-gray-400">
                          {vehicle.rating} ({vehicle.reviews} avis)
                        </span>
                      </div>

                      {/* Price */}
                      <div className="flex items-end justify-between">
                        <div>
                          <div className="text-gray-400 text-sm">À partir de</div>
                          <div className="text-2xl font-bold text-amber-500">{vehicle.price} DH</div>
                          <div className="text-gray-500 text-xs">par jour</div>
                        </div>
                        <button className="bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-black font-semibold px-4 py-2 rounded-lg transition">
                          Réserver
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="bg-gradient-to-br from-gray-900 to-gray-950 border border-amber-500/10 rounded-xl p-12 text-center">
                <p className="text-gray-400 mb-4">Aucune voiture disponible pour ces critères</p>
                <p className="text-gray-500 text-sm">Essayez une autre ville ou une autre date</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}