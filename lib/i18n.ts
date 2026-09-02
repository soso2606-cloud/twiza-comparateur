export type Locale = 'fr' | 'ar' | 'en';

export const locales: Locale[] = ['fr', 'ar', 'en'];

export const localeLabels: Record<Locale, string> = {
  fr: 'FR',
  en: 'EN',
  ar: 'ع',
};

export const localeDir: Record<Locale, 'ltr' | 'rtl'> = {
  fr: 'ltr',
  en: 'ltr',
  ar: 'rtl',
};

type Dict = {
  meta: {
    title: string;
    description: string;
  };
  nav: {
    home: string;
    offers: string;
    agencies: string;
    help: string;
    contact: string;
  };
  hero: {
    badge: string;
    title: string;
    subtitle: string;
    city: string;
    cityPlaceholder: string;
    airportsGroup: string;
    citiesGroup: string;
    departureDate: string;
    returnDate: string;
    compare: string;
  };
  vehicles: {
    sectionTitle: string;
    sectionSubtitle: string;
    sortLabel: string;
    sortRecommended: string;
    sortPriceAsc: string;
    sortPriceDesc: string;
    sortRating: string;
    perDay: string;
    book: string;
  };
  why: {
    title: string;
    subtitle: string;
    f1Title: string;
    f1Desc: string;
    f2Title: string;
    f2Desc: string;
    f3Title: string;
    f3Desc: string;
  };
  footer: {
    tagline: string;
    citiesTitle: string;
    companyTitle: string;
    helpTitle: string;
    about: string;
    careers: string;
    press: string;
    partners: string;
    helpCenter: string;
    contact: string;
    terms: string;
    privacy: string;
    rights: string;
  };
  cities: Record<string, string>;
  categories: Record<string, string>;
};

const fr: Dict = {
  meta: {
    title: 'Twiza Mobility — Comparateur de location de voitures au Maroc',
    description:
      'Comparez les meilleures offres de location de voitures au Maroc. Casablanca, Marrakech, Rabat, Tanger, Agadir.',
  },
  nav: {
    home: 'Accueil',
    offers: 'Offres',
    agencies: 'Agences',
    help: 'Aide',
    contact: 'Nous contacter',
  },
  hero: {
    badge: 'Comparateur n°1 au Maroc',
    title: 'Trouvez la voiture idéale au meilleur prix',
    subtitle:
      'Comparez les offres de dizaines d\u2019agences partout au Maroc en quelques secondes.',
    city: 'Ville de prise en charge',
    cityPlaceholder: 'Choisir une ville',
    airportsGroup: 'Aéroports',
    citiesGroup: 'Villes',
    departureDate: 'Date de départ',
    returnDate: 'Date de retour',
    compare: 'Comparer',
  },
  vehicles: {
    sectionTitle: 'Offres disponibles',
    sectionSubtitle:
      'véhicules trouvés — prix par jour, en dirhams marocains (MAD).',
    sortLabel: 'Trier par :',
    sortRecommended: 'Recommandés',
    sortPriceAsc: 'Prix croissant',
    sortPriceDesc: 'Prix décroissant',
    sortRating: 'Mieux notés',
    perDay: 'MAD / jour',
    book: 'Réserver',
  },
  why: {
    title: 'Pourquoi Twiza',
    subtitle: 'La plateforme de confiance pour louer votre voiture au Maroc.',
    f1Title: 'Meilleur prix garanti',
    f1Desc:
      "Comparez jusqu\u2019à 30 agences et économisez jusqu\u2019à 40% sur votre location.",
    f2Title: 'Réservation sécurisée',
    f2Desc:
      "Paiement protégé et annulation gratuite jusqu\u2019à 48h avant le départ.",
    f3Title: 'Support en français 24/7',
    f3Desc:
      'Une équipe locale disponible à tout moment pour vous accompagner.',
  },
  footer: {
    tagline: 'Le comparateur de location de voitures de référence au Maroc.',
    citiesTitle: 'Villes',
    companyTitle: 'Entreprise',
    helpTitle: 'Aide',
    about: 'À propos',
    careers: 'Carrières',
    press: 'Presse',
    partners: 'Partenaires',
    helpCenter: "Centre d'aide",
    contact: 'Contact',
    terms: 'Conditions générales',
    privacy: 'Confidentialité',
    rights: 'Tous droits réservés.',
  },
  cities: {
    'Casablanca Mohammed V': 'Casablanca Mohammed V',
    'Marrakech Ménara': 'Marrakech Ménara',
    'Agadir Al Massira': 'Agadir Al Massira',
    'Fès Saïss': 'Fès Saïss',
    'Tanger Ibn Battouta': 'Tanger Ibn Battouta',
    'Rabat-Salé': 'Rabat-Salé',
    'Oujda Angads': 'Oujda Angads',
    Casablanca: 'Casablanca',
    Rabat: 'Rabat',
    Salé: 'Salé',
    Témara: 'Témara',
    Marrakech: 'Marrakech',
    Fès: 'Fès',
    Tanger: 'Tanger',
    Agadir: 'Agadir',
    Meknès: 'Meknès',
    Oujda: 'Oujda',
    Kénitra: 'Kénitra',
    Tétouan: 'Tétouan',
    Mohammedia: 'Mohammedia',
    'El Jadida': 'El Jadida',
    Safi: 'Safi',
    'Béni Mellal': 'Béni Mellal',
    Nador: 'Nador',
    Essaouira: 'Essaouira',
  },
  categories: {
    Économique: 'Économique',
    Citadine: 'Citadine',
    SUV: 'SUV',
    Luxe: 'Luxe',
    Utilitaire: 'Utilitaire',
  },
};

const en: Dict = {
  meta: {
    title: 'Twiza Mobility — Car rental comparison in Morocco',
    description:
      'Compare the best car rental deals in Morocco. Casablanca, Marrakech, Rabat, Tangier, Agadir.',
  },
  nav: {
    home: 'Home',
    offers: 'Offers',
    agencies: 'Agencies',
    help: 'Help',
    contact: 'Contact us',
  },
  hero: {
    badge: '#1 comparison platform in Morocco',
    title: 'Find the ideal car at the best price',
    subtitle:
      'Compare offers from dozens of agencies across Morocco in just a few seconds.',
    city: 'Pick-up city',
    cityPlaceholder: 'Choose a city',
    airportsGroup: 'Airports',
    citiesGroup: 'Cities',
    departureDate: 'Departure date',
    returnDate: 'Return date',
    compare: 'Compare',
  },
  vehicles: {
    sectionTitle: 'Available offers',
    sectionSubtitle:
      'vehicles found — price per day, in Moroccan dirhams (MAD).',
    sortLabel: 'Sort by:',
    sortRecommended: 'Recommended',
    sortPriceAsc: 'Price: low to high',
    sortPriceDesc: 'Price: high to low',
    sortRating: 'Top rated',
    perDay: 'MAD / day',
    book: 'Book',
  },
  why: {
    title: 'Why Twiza',
    subtitle: 'The trusted platform to rent your car in Morocco.',
    f1Title: 'Best price guaranteed',
    f1Desc:
      'Compare up to 30 agencies and save up to 40% on your rental.',
    f2Title: 'Secure booking',
    f2Desc:
      'Protected payment and free cancellation up to 48h before departure.',
    f3Title: '24/7 support',
    f3Desc:
      'A local team available at any time to assist you.',
  },
  footer: {
    tagline: 'The leading car rental comparison platform in Morocco.',
    citiesTitle: 'Cities',
    companyTitle: 'Company',
    helpTitle: 'Help',
    about: 'About',
    careers: 'Careers',
    press: 'Press',
    partners: 'Partners',
    helpCenter: 'Help center',
    contact: 'Contact',
    terms: 'Terms & conditions',
    privacy: 'Privacy',
    rights: 'All rights reserved.',
  },
  cities: {
    'Casablanca Mohammed V': 'Casablanca Mohammed V',
    'Marrakech Ménara': 'Marrakech Menara',
    'Agadir Al Massira': 'Agadir Al Massira',
    'Fès Saïss': 'Fez Saiss',
    'Tanger Ibn Battouta': 'Tangier Ibn Battouta',
    'Rabat-Salé': 'Rabat-Salé',
    'Oujda Angads': 'Oujda Angads',
    Casablanca: 'Casablanca',
    Rabat: 'Rabat',
    Salé: 'Salé',
    Témara: 'Temara',
    Marrakech: 'Marrakech',
    Fès: 'Fez',
    Tanger: 'Tangier',
    Agadir: 'Agadir',
    Meknès: 'Meknes',
    Oujda: 'Oujda',
    Kénitra: 'Kenitra',
    Tétouan: 'Tetouan',
    Mohammedia: 'Mohammedia',
    'El Jadida': 'El Jadida',
    Safi: 'Safi',
    'Béni Mellal': 'Beni Mellal',
    Nador: 'Nador',
    Essaouira: 'Essaouira',
  },
  categories: {
    Économique: 'Economy',
    Citadine: 'City car',
    SUV: 'SUV',
    Luxe: 'Luxury',
    Utilitaire: 'Utility',
  },
};

const ar: Dict = {
  meta: {
    title: 'توويزا موبيليتي — مقارنة تأجير السيارات في المغرب',
    description:
      'قارن أفضل عروض تأجير السيارات في المغرب. الدار البيضاء، مراكش، الرباط، طنجة، أكادير.',
  },
  nav: {
    home: 'الرئيسية',
    offers: 'العروض',
    agencies: 'الوكالات',
    help: 'المساعدة',
    contact: 'اتصل بنا',
  },
  hero: {
    badge: 'منصة المقارنة رقم 1 في المغرب',
    title: 'اعثر على السيارة المثالية بأفضل سعر',
    subtitle: 'قارن عروض عشرات الوكالات في جميع أنحاء المغرب في ثوانٍ.',
    city: 'مدينة الاستلام',
    cityPlaceholder: 'اختر مدينة',
    airportsGroup: 'المطارات',
    citiesGroup: 'المدن',
    departureDate: 'تاريخ المغادرة',
    returnDate: 'تاريخ العودة',
    compare: 'قارن',
  },
  vehicles: {
    sectionTitle: 'العروض المتاحة',
    sectionSubtitle: 'مركبات — السعر لكل يوم، بالدرهم المغربي.',
    sortLabel: 'ترتيب حسب:',
    sortRecommended: 'موصى به',
    sortPriceAsc: 'السعر: من الأقل إلى الأعلى',
    sortPriceDesc: 'السعر: من الأعلى إلى الأقل',
    sortRating: 'الأعلى تقييماً',
    perDay: 'درهم / يوم',
    book: 'احجز',
  },
  why: {
    title: 'لماذا توويزا',
    subtitle: 'المنصة الموثوقة لاستئجار سيارتك في المغرب.',
    f1Title: 'أفضل سعر مضمون',
    f1Desc: 'قارن حتى 30 وكالة ووفّر حتى 40% على الإيجار.',
    f2Title: 'حجز آمن',
    f2Desc: 'دفع آمن وإلغاء مجاني حتى 48 ساعة قبل المغادرة.',
    f3Title: 'دعم على مدار الساعة',
    f3Desc: 'فريق محلي متاح في أي وقت لمساعدتك.',
  },
  footer: {
    tagline: 'منصة مقارنة تأجير السيارات الرائدة في المغرب.',
    citiesTitle: 'المدن',
    companyTitle: 'الشركة',
    helpTitle: 'المساعدة',
    about: 'من نحن',
    careers: 'وظائف',
    press: 'الصحافة',
    partners: 'الشركاء',
    helpCenter: 'مركز المساعدة',
    contact: 'اتصل',
    terms: 'الشروط والأحكام',
    privacy: 'الخصوصية',
    rights: 'جميع الحقوق محفوظة.',
  },
  cities: {
    'Casablanca Mohammed V': 'الدار البيضاء محمد الخامس',
    'Marrakech Ménara': 'مراكش المنارة',
    'Agadir Al Massira': 'أكادير المسيرة',
    'Fès Saïss': 'فاس سايس',
    'Tanger Ibn Battouta': 'طنجة ابن بطوطة',
    'Rabat-Salé': 'الرباط-سلا',
    'Oujda Angads': 'وجدة أنجاد',
    Casablanca: 'الدار البيضاء',
    Rabat: 'الرباط',
    Salé: 'سلا',
    Témara: 'تمارة',
    Marrakech: 'مراكش',
    Fès: 'فاس',
    Tanger: 'طنجة',
    Agadir: 'أكادير',
    Meknès: 'مكناس',
    Oujda: 'وجدة',
    Kénitra: 'القنيطرة',
    Tétouan: 'تطوان',
    Mohammedia: 'المحمدية',
    'El Jadida': 'الجديدة',
    Safi: 'آسفي',
    'Béni Mellal': 'بني ملال',
    Nador: 'الناظور',
    Essaouira: 'الصويرة',
  },
  categories: {
    Économique: 'اقتصادية',
    Citadine: 'مدينة',
    SUV: 'دفع رباعي',
    Luxe: 'فاخرة',
    Utilitaire: 'نفعية',
  },
};

export const translations: Record<Locale, Dict> = { fr, en, ar };

export type Translation = typeof fr;
