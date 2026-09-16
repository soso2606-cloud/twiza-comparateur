export type Lang = 'fr' | 'en' | 'ar';

export const LANGUAGES: { code: Lang; label: string; dir: 'ltr' | 'rtl' }[] = [
  { code: 'fr', label: 'Fran\u00e7ais', dir: 'ltr' },
  { code: 'en', label: 'English', dir: 'ltr' },
  { code: 'ar', label: '\u0627\u0644\u0639\u0631\u0628\u064a\u0629', dir: 'rtl' },
];

type Dict = Record<string, string>;

export const translations: Record<Lang, Dict> = {
  fr: {
    // Navigation
    nav_home: 'Accueil',
    nav_how: 'Comment \u00e7a marche',
    nav_reviews: 'Avis',
    nav_prestige: 'Prestige',
    nav_gift_card: 'Carte cadeau',
    nav_career: 'Carri\u00e8re',
    nav_help: 'Aide',
    nav_become_partner: 'Devenir partenaire',
    nav_client_login: 'Connexion client',

    // Hero
    hero_badge: 'R\u00e9seau Twiza \u2014 agences ind\u00e9pendantes v\u00e9rifi\u00e9es',
    hero_title_1: 'Trouvez votre voiture,',
    hero_title_2: 'partout au Maroc.',
    hero_subtitle:
      "Comparez les meilleurs tarifs aupr\u00e8s de nos agences partenaires. R\u00e9servez en quelques minutes et roulez l'esprit tranquille.",
    hero_city_label: 'VILLE',
    hero_city_placeholder: 'Choisir une ville',
    hero_dates_label: 'DATES',
    hero_search_button: 'Comparer les offres',
    hero_stat_bookings: 'R\u00e9servations r\u00e9ussies',
    hero_stat_agencies: 'Agences partenaires',
    hero_stat_rating: 'Note moyenne',

    // Categories
    categories_title: 'Cat\u00e9gories de Voitures',
    categories_subtitle: 'Un v\u00e9hicule pour chaque besoin',

    // How it works
    how_title_1: 'Comment \u00e7a',
    how_title_2: 'marche',
    how_step1_title: 'Recherchez',
    how_step1_desc: 'Choisissez votre ville et vos dates de location',
    how_step2_title: 'R\u00e9servez',
    how_step2_desc: 'Processus simple et rapide directement depuis votre t\u00e9l\u00e9phone',
    how_step3_title: 'Roulez',
    how_step3_desc: "R\u00e9cup\u00e9rez votre v\u00e9hicule aupr\u00e8s de l'agence et profitez de votre trajet",

    // Trust
    trust_verified_title: 'Agences v\u00e9rifi\u00e9es',
    trust_verified_desc: 'Tous nos partenaires sont certifi\u00e9s et assur\u00e9s',
    trust_price_title: 'Meilleurs prix',
    trust_price_desc: 'Comparez et trouvez les meilleures offres en temps r\u00e9el',
    trust_fast_title: 'R\u00e9servation en 2 min',
    trust_fast_desc: 'Processus simple et rapide directement depuis votre t\u00e9l\u00e9phone',

    // FAQ
    faq_title: 'Questions fr\u00e9quentes',

    // CTA
    cta_title: 'Rejoignez le r\u00e9seau Twiza',
    cta_subtitle:
      "Twiza n'est pas une agence de location \u2014 c'est un r\u00e9seau qui connecte des agences ind\u00e9pendantes v\u00e9rifi\u00e9es partout au Maroc.",
    cta_button: 'Rejoindre le r\u00e9seau',

    // Footer
    footer_rights: 'Tous droits r\u00e9serv\u00e9s.',
    footer_terms: 'Conditions',
    footer_privacy: 'Politique',
    footer_help: 'Aide',

    // Recherche
    recherche_title: 'Rechercher une voiture',
    recherche_city_label: 'Ville',
    recherche_dates_label: 'Dates',
    recherche_city_placeholder: 'S\u00e9lectionner une ville',
    recherche_search_button: 'Rechercher',
    recherche_loading: 'Recherche en cours...',
    recherche_sort_label: 'Trier par',
    recherche_sort_relevance: 'Pertinence',
    recherche_sort_price_asc: 'Prix croissant',
    recherche_sort_price_desc: 'Prix d\u00e9croissant',
    recherche_results_title: 'Voitures disponibles \u00e0',
    recherche_from: '\u00c0 partir de',
    recherche_per_day: 'par jour',
    recherche_total: 'au total',
    recherche_reserve_button: 'R\u00e9server',
    recherche_no_results: 'Aucune voiture disponible pour ces crit\u00e8res',

    // Reservation
    reservation_title: 'Finaliser votre r\u00e9servation',
    reservation_your_info: 'Vos informations',
    reservation_name: 'Nom complet',
    reservation_phone: 'T\u00e9l\u00e9phone',
    reservation_email: 'Email',
    reservation_summary: 'R\u00e9capitulatif',
    reservation_dates: 'Dates',
    reservation_total_price: 'Prix total',
    reservation_confirm_button: 'Confirmer la r\u00e9servation',
    reservation_sending: 'Envoi...',
    reservation_success_title: 'Demande envoy\u00e9e !',
    reservation_success_text: "L'agence va confirmer votre r\u00e9servation rapidement.",

    // Dashboard client
    dash_my_bookings: 'Mes r\u00e9servations',
    dash_search: 'Recherche',
    dash_favorites: 'Favoris',
    dash_points: 'Points',
    dash_my_account: 'Mon compte',
    dash_no_bookings: "Vous n'avez pas encore de r\u00e9servation.",
    dash_leave_review: 'Laisser un avis',

    // Aide
    aide_title: 'Aide & FAQ',
    aide_subtitle: 'Retrouvez ici les r\u00e9ponses aux questions les plus fr\u00e9quentes.',
  },

  en: {
    nav_home: 'Home',
    nav_how: 'How it works',
    nav_reviews: 'Reviews',
    nav_prestige: 'Prestige',
    nav_gift_card: 'Gift card',
    nav_career: 'Careers',
    nav_help: 'Help',
    nav_become_partner: 'Become a partner',
    nav_client_login: 'Customer login',

    hero_badge: 'Twiza Network \u2014 verified independent agencies',
    hero_title_1: 'Find your car,',
    hero_title_2: 'anywhere in Morocco.',
    hero_subtitle:
      'Compare the best rates from our partner agencies. Book in minutes and drive with peace of mind.',
    hero_city_label: 'CITY',
    hero_city_placeholder: 'Choose a city',
    hero_dates_label: 'DATES',
    hero_search_button: 'Compare offers',
    hero_stat_bookings: 'Successful bookings',
    hero_stat_agencies: 'Partner agencies',
    hero_stat_rating: 'Average rating',

    categories_title: 'Car Categories',
    categories_subtitle: 'A vehicle for every need',

    how_title_1: 'How it',
    how_title_2: 'works',
    how_step1_title: 'Search',
    how_step1_desc: 'Choose your city and rental dates',
    how_step2_title: 'Book',
    how_step2_desc: 'Simple, fast process right from your phone',
    how_step3_title: 'Drive',
    how_step3_desc: 'Pick up your vehicle from the agency and enjoy your trip',

    trust_verified_title: 'Verified agencies',
    trust_verified_desc: 'All our partners are certified and insured',
    trust_price_title: 'Best prices',
    trust_price_desc: 'Compare and find the best offers in real time',
    trust_fast_title: 'Book in 2 minutes',
    trust_fast_desc: 'Simple, fast process right from your phone',

    faq_title: 'Frequently asked questions',

    cta_title: 'Join the Twiza network',
    cta_subtitle:
      "Twiza isn't a rental agency \u2014 it's a network connecting verified independent agencies across Morocco.",
    cta_button: 'Join the network',

    footer_rights: 'All rights reserved.',
    footer_terms: 'Terms',
    footer_privacy: 'Privacy',
    footer_help: 'Help',

    // Recherche
    recherche_title: 'Search for a car',
    recherche_city_label: 'City',
    recherche_dates_label: 'Dates',
    recherche_city_placeholder: 'Select a city',
    recherche_search_button: 'Search',
    recherche_loading: 'Searching...',
    recherche_sort_label: 'Sort by',
    recherche_sort_relevance: 'Relevance',
    recherche_sort_price_asc: 'Price: low to high',
    recherche_sort_price_desc: 'Price: high to low',
    recherche_results_title: 'Cars available in',
    recherche_from: 'From',
    recherche_per_day: 'per day',
    recherche_total: 'total',
    recherche_reserve_button: 'Book',
    recherche_no_results: 'No cars available for these criteria',

    // Reservation
    reservation_title: 'Complete your booking',
    reservation_your_info: 'Your information',
    reservation_name: 'Full name',
    reservation_phone: 'Phone',
    reservation_email: 'Email',
    reservation_summary: 'Summary',
    reservation_dates: 'Dates',
    reservation_total_price: 'Total price',
    reservation_confirm_button: 'Confirm booking',
    reservation_sending: 'Sending...',
    reservation_success_title: 'Request sent!',
    reservation_success_text: 'The agency will confirm your booking shortly.',

    // Dashboard client
    dash_my_bookings: 'My bookings',
    dash_search: 'Search',
    dash_favorites: 'Favorites',
    dash_points: 'Points',
    dash_my_account: 'My account',
    dash_no_bookings: "You don't have any bookings yet.",
    dash_leave_review: 'Leave a review',

    // Aide
    aide_title: 'Help & FAQ',
    aide_subtitle: 'Find answers to the most frequently asked questions here.',
  },

  ar: {
    nav_home: '\u0627\u0644\u0631\u0626\u064a\u0633\u064a\u0629',
    nav_how: '\u0643\u064a\u0641 \u064a\u0639\u0645\u0644',
    nav_reviews: '\u0627\u0644\u0622\u0631\u0627\u0621',
    nav_prestige: '\u0628\u0631\u0633\u062a\u064a\u062c',
    nav_gift_card: '\u0628\u0637\u0627\u0642\u0629 \u0647\u062f\u064a\u0629',
    nav_career: '\u0648\u0638\u0627\u0626\u0641',
    nav_help: '\u0645\u0633\u0627\u0639\u062f\u0629',
    nav_become_partner: '\u0643\u0646 \u0634\u0631\u064a\u0643\u0627',
    nav_client_login: '\u062f\u062e\u0648\u0644 \u0627\u0644\u0639\u0645\u064a\u0644',

    hero_badge: '\u0634\u0628\u0643\u0629 \u062a\u064a\u0632\u0627 \u2014 \u0648\u0643\u0627\u0644\u0627\u062a \u0645\u0633\u062a\u0642\u0644\u0629 \u0648\u0645\u0648\u062b\u0642\u0629',
    hero_title_1: '\u0627\u0639\u062b\u0631 \u0639\u0644\u0649 \u0633\u064a\u0627\u0631\u062a\u0643\u060c',
    hero_title_2: '\u0641\u064a \u0623\u064a \u0645\u0643\u0627\u0646 \u0628\u0627\u0644\u0645\u063a\u0631\u0628.',
    hero_subtitle:
      '\u0642\u0627\u0631\u0646 \u0623\u0641\u0636\u0644 \u0627\u0644\u0623\u0633\u0639\u0627\u0631 \u0644\u062f\u0649 \u0648\u0643\u0627\u0644\u0627\u0626\u0646\u0627 \u0627\u0644\u0634\u0631\u0643\u0627\u0621. \u0627\u062d\u062c\u0632 \u0641\u064a \u062f\u0642\u0627\u0626\u0642 \u0648\u0642\u062f \u0628\u0627\u0637\u0645\u0626\u0646\u0627\u0646.',
    hero_city_label: '\u0627\u0644\u0645\u062f\u064a\u0646\u0629',
    hero_city_placeholder: '\u0627\u062e\u062a\u0631 \u0645\u062f\u064a\u0646\u0629',
    hero_dates_label: '\u0627\u0644\u062a\u0648\u0627\u0631\u064a\u062e',
    hero_search_button: '\u0642\u0627\u0631\u0646 \u0627\u0644\u0639\u0631\u0648\u0636',
    hero_stat_bookings: '\u062d\u062c\u0648\u0632\u0627\u062a \u0646\u0627\u062c\u062d\u0629',
    hero_stat_agencies: '\u0648\u0643\u0627\u0644\u0627\u062a \u0634\u0631\u064a\u0643\u0629',
    hero_stat_rating: '\u0645\u062a\u0648\u0633\u0637 \u0627\u0644\u062a\u0642\u064a\u064a\u0645',

    categories_title: '\u0641\u0626\u0627\u062a \u0627\u0644\u0633\u064a\u0627\u0631\u0627\u062a',
    categories_subtitle: '\u0633\u064a\u0627\u0631\u0629 \u0644\u0643\u0644 \u0627\u062d\u062a\u064a\u0627\u062c',

    how_title_1: '\u0643\u064a\u0641',
    how_title_2: '\u064a\u0639\u0645\u0644',
    how_step1_title: '\u0627\u0628\u062d\u062b',
    how_step1_desc: '\u0627\u062e\u062a\u0631 \u0645\u062f\u064a\u0646\u062a\u0643 \u0648\u062a\u0648\u0627\u0631\u064a\u062e \u0627\u0644\u0627\u0633\u062a\u0626\u062c\u0627\u0631',
    how_step2_title: '\u0627\u062d\u062c\u0632',
    how_step2_desc: '\u0639\u0645\u0644\u064a\u0629 \u0628\u0633\u064a\u0637\u0629 \u0648\u0633\u0631\u064a\u0639\u0629 \u0645\u0628\u0627\u0634\u0631\u0629 \u0645\u0646 \u0647\u0627\u062a\u0641\u0643',
    how_step3_title: '\u0642\u062f',
    how_step3_desc: '\u0627\u0633\u062a\u0644\u0645 \u0633\u064a\u0627\u0631\u062a\u0643 \u0645\u0646 \u0627\u0644\u0648\u0643\u0627\u0644\u0629 \u0648\u0627\u0633\u062a\u0645\u062a\u0639 \u0628\u0631\u062d\u0644\u062a\u0643',

    trust_verified_title: '\u0648\u0643\u0627\u0644\u0627\u062a \u0645\u0648\u062b\u0642\u0629',
    trust_verified_desc: '\u062c\u0645\u064a\u0639 \u0634\u0631\u0643\u0627\u0626\u0646\u0627 \u0645\u0639\u062a\u0645\u062f\u0648\u0646 \u0648\u0645\u0624\u0645\u0646 \u0639\u0644\u064a\u0647\u0645',
    trust_price_title: '\u0623\u0641\u0636\u0644 \u0627\u0644\u0623\u0633\u0639\u0627\u0631',
    trust_price_desc: '\u0642\u0627\u0631\u0646 \u0648\u0627\u0639\u062b\u0631 \u0639\u0644\u0649 \u0623\u0641\u0636\u0644 \u0627\u0644\u0639\u0631\u0648\u0636 \u0641\u064a \u0627\u0644\u0648\u0642\u062a \u0627\u0644\u0641\u0639\u0644\u064a',
    trust_fast_title: '\u0627\u062d\u062c\u0632 \u0641\u064a \u062f\u0642\u064a\u0642\u062a\u064a\u0646',
    trust_fast_desc: '\u0639\u0645\u0644\u064a\u0629 \u0628\u0633\u064a\u0637\u0629 \u0648\u0633\u0631\u064a\u0639\u0629 \u0645\u0628\u0627\u0634\u0631\u0629 \u0645\u0646 \u0647\u0627\u062a\u0641\u0643',

    faq_title: '\u0627\u0644\u0623\u0633\u0626\u0644\u0629 \u0627\u0644\u0634\u0627\u0626\u0639\u0629',

    cta_title: '\u0627\u0646\u0636\u0645 \u0625\u0644\u0649 \u0634\u0628\u0643\u0629 \u062a\u064a\u0632\u0627',
    cta_subtitle:
      '\u062a\u064a\u0632\u0627 \u0644\u064a\u0633\u062a \u0648\u0643\u0627\u0644\u0629 \u062a\u0623\u062c\u064a\u0631 \u2014 \u0628\u0644 \u0647\u064a \u0634\u0628\u0643\u0629 \u062a\u0631\u0628\u0637 \u0648\u0643\u0627\u0644\u0627\u062a \u0645\u0633\u062a\u0642\u0644\u0629 \u0648\u0645\u0648\u062b\u0642\u0629 \u0641\u064a \u062c\u0645\u064a\u0639 \u0623\u0646\u062d\u0627\u0621 \u0627\u0644\u0645\u063a\u0631\u0628.',
    cta_button: '\u0627\u0646\u0636\u0645 \u0625\u0644\u0649 \u0627\u0644\u0634\u0628\u0643\u0629',

    footer_rights: '\u062c\u0645\u064a\u0639 \u0627\u0644\u062d\u0642\u0648\u0642 \u0645\u062d\u0641\u0648\u0638\u0629.',
    footer_terms: '\u0627\u0644\u0634\u0631\u0648\u0637',
    footer_privacy: '\u0627\u0644\u062e\u0635\u0648\u0635\u064a\u0629',
    footer_help: '\u0645\u0633\u0627\u0639\u062f\u0629',

    // Recherche
    recherche_title: '\u0627\u0628\u062d\u062b \u0639\u0646 \u0633\u064a\u0627\u0631\u0629',
    recherche_city_label: '\u0627\u0644\u0645\u062f\u064a\u0646\u0629',
    recherche_dates_label: '\u0627\u0644\u062a\u0648\u0627\u0631\u064a\u062e',
    recherche_city_placeholder: '\u0627\u062e\u062a\u0631 \u0645\u062f\u064a\u0646\u0629',
    recherche_search_button: '\u0628\u062d\u062b',
    recherche_loading: '\u062c\u0627\u0631\u064d \u0627\u0644\u0628\u062d\u062b...',
    recherche_sort_label: '\u0627\u0644\u062a\u0631\u062a\u064a\u0628 \u062d\u0633\u0628',
    recherche_sort_relevance: '\u0627\u0644\u0623\u0643\u062b\u0631 \u0645\u0644\u0627\u0621\u0645\u0629',
    recherche_sort_price_asc: '\u0627\u0644\u0633\u0639\u0631: \u0645\u0646 \u0627\u0644\u0623\u0642\u0644 \u0625\u0644\u0649 \u0627\u0644\u0623\u0639\u0644\u0649',
    recherche_sort_price_desc: '\u0627\u0644\u0633\u0639\u0631: \u0645\u0646 \u0627\u0644\u0623\u0639\u0644\u0649 \u0625\u0644\u0649 \u0627\u0644\u0623\u0642\u0644',
    recherche_results_title: '\u0633\u064a\u0627\u0631\u0627\u062a \u0645\u062a\u0648\u0641\u0631\u0629 \u0641\u064a',
    recherche_from: '\u0627\u0628\u062a\u062f\u0627\u0621\u064b \u0645\u0646',
    recherche_per_day: '\u0641\u064a \u0627\u0644\u064a\u0648\u0645',
    recherche_total: '\u0627\u0644\u0645\u062c\u0645\u0648\u0639',
    recherche_reserve_button: '\u0627\u062d\u062c\u0632',
    recherche_no_results: '\u0644\u0627 \u062a\u0648\u062c\u062f \u0633\u064a\u0627\u0631\u0627\u062a \u0645\u062a\u0627\u062d\u0629 \u0644\u0647\u0630\u0647 \u0627\u0644\u0645\u0639\u0627\u064a\u064a\u0631',

    // Reservation
    reservation_title: '\u0623\u0643\u0645\u0644 \u062d\u062c\u0632\u0643',
    reservation_your_info: '\u0645\u0639\u0644\u0648\u0645\u0627\u062a\u0643',
    reservation_name: '\u0627\u0644\u0627\u0633\u0645 \u0627\u0644\u0643\u0627\u0645\u0644',
    reservation_phone: '\u0627\u0644\u0647\u0627\u062a\u0641',
    reservation_email: '\u0627\u0644\u0628\u0631\u064a\u062f \u0627\u0644\u0625\u0644\u0643\u062a\u0631\u0648\u0646\u064a',
    reservation_summary: '\u0627\u0644\u0645\u0644\u062e\u0635',
    reservation_dates: '\u0627\u0644\u062a\u0648\u0627\u0631\u064a\u062e',
    reservation_total_price: '\u0627\u0644\u0633\u0639\u0631 \u0627\u0644\u0625\u062c\u0645\u0627\u0644\u064a',
    reservation_confirm_button: '\u062a\u0623\u0643\u064a\u062f \u0627\u0644\u062d\u062c\u0632',
    reservation_sending: '\u062c\u0627\u0631\u064d \u0627\u0644\u0625\u0631\u0633\u0627\u0644...',
    reservation_success_title: '\u062a\u0645 \u0625\u0631\u0633\u0627\u0644 \u0627\u0644\u0637\u0644\u0628!',
    reservation_success_text: '\u0633\u062a\u0624\u0643\u062f \u0627\u0644\u0648\u0643\u0627\u0644\u0629 \u062d\u062c\u0632\u0643 \u0642\u0631\u064a\u0628\u064b\u0627.',

    // Dashboard client
    dash_my_bookings: '\u062d\u062c\u0648\u0632\u0627\u062a\u064a',
    dash_search: '\u0628\u062d\u062b',
    dash_favorites: '\u0627\u0644\u0645\u0641\u0636\u0644\u0629',
    dash_points: '\u0627\u0644\u0646\u0642\u0627\u0637',
    dash_my_account: '\u062d\u0633\u0627\u0628\u064a',
    dash_no_bookings: '\u0644\u064a\u0633 \u0644\u062f\u064a\u0643 \u0623\u064a \u062d\u062c\u0632 \u0628\u0639\u062f.',
    dash_leave_review: '\u0627\u062a\u0631\u0643 \u062a\u0642\u064a\u064a\u0645\u064b\u0627',

    // Aide
    aide_title: '\u0627\u0644\u0645\u0633\u0627\u0639\u062f\u0629 \u0648\u0627\u0644\u0623\u0633\u0626\u0644\u0629 \u0627\u0644\u0634\u0627\u0626\u0639\u0629',
    aide_subtitle: '\u0627\u0639\u062b\u0631 \u0647\u0646\u0627 \u0639\u0644\u0649 \u0625\u062c\u0627\u0628\u0627\u062a \u0644\u0623\u0643\u062b\u0631 \u0627\u0644\u0623\u0633\u0626\u0644\u0629 \u0634\u064a\u0648\u0639\u064b\u0627.',
  },
};