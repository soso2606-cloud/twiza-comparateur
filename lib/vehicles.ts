export type Vehicle = {
  id: string;
  model: string;
  category: string;
  agency: string;
  rating: number;
  pricePerDay: number;
  image: string;
};

export const cities = [
  'Casablanca Mohammed V',
  'Marrakech Ménara',
  'Agadir Al Massira',
  'Fès Saïss',
  'Tanger Ibn Battouta',
  'Rabat-Salé',
  'Oujda Angads',
  'Casablanca',
  'Rabat',
  'Salé',
  'Témara',
  'Marrakech',
  'Fès',
  'Tanger',
  'Agadir',
  'Meknès',
  'Oujda',
  'Kénitra',
  'Tétouan',
  'Mohammedia',
  'El Jadida',
  'Safi',
  'Béni Mellal',
  'Nador',
  'Essaouira',
] as const;

export const vehicles: Vehicle[] = [
  {
    id: '1',
    model: 'Dacia Logan',
    category: 'Économique',
    agency: 'AutoMaroc',
    rating: 4.3,
    pricePerDay: 220,
    image:
      'https://images.pexels.com/photos/21821470/pexels-photo-21821470.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  },
  {
    id: '2',
    model: 'Renault Clio 5',
    category: 'Citadine',
    agency: 'DriveMarrakech',
    rating: 4.6,
    pricePerDay: 280,
    image:
      'https://images.pexels.com/photos/12310882/pexels-photo-12310882.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  },
  {
    id: '3',
    model: 'Hyundai Tucson',
    category: 'SUV',
    agency: 'Atlas Cars',
    rating: 4.7,
    pricePerDay: 550,
    image:
      'https://images.pexels.com/photos/17612417/pexels-photo-17612417.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  },
  {
    id: '4',
    model: 'Mercedes Classe C',
    category: 'Luxe',
    agency: 'PrestigeMobility',
    rating: 4.9,
    pricePerDay: 950,
    image:
      'https://images.pexels.com/photos/11945283/pexels-photo-11945283.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  },
  {
    id: '5',
    model: 'Smart Forfour',
    category: 'Citadine',
    agency: 'CityDrive',
    rating: 4.1,
    pricePerDay: 190,
    image:
      'https://images.pexels.com/photos/18379620/pexels-photo-18379620.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  },
  {
    id: '6',
    model: 'Volkswagen Amarok',
    category: 'Utilitaire',
    agency: 'Atlas Cars',
    rating: 4.4,
    pricePerDay: 620,
    image:
      'https://images.pexels.com/photos/18491925/pexels-photo-18491925.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  },
];
