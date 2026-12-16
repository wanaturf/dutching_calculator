/* Textes du site et adresses des pages, en français et en anglais.
   Règle d'Arnaud : les paris sportifs passent toujours en premier. */
export type Lang = 'fr' | 'en';
export const LANGS: Lang[] = ['fr', 'en'];
export const SITE = 'https://equilibet.com';
export const APP = '/app/';

/* Une clé par page ; chaque page a son adresse dans chaque langue (pour hreflang et le sélecteur de langue). */
export const ROUTES = {
  home: { fr: '/fr/', en: '/en/' },
  calc: { fr: '/fr/calculatrice/', en: '/en/calculator/' },
  articles: { fr: '/fr/articles/', en: '/en/articles/' },
  about: { fr: '/fr/a-propos/', en: '/en/about/' },
  legal: { fr: '/fr/mentions-legales/', en: '/en/legal/' },
  install: { fr: '/fr/#installer', en: '/en/#install' }
} as const;
export type RouteKey = keyof typeof ROUTES;

export const T = {
  fr: {
    htmlLang: 'fr-FR', ogLocale: 'fr_FR',
    nav: { home: 'Accueil', calc: 'Calculatrice', articles: 'Articles', about: 'À propos' },
    install: 'Installer l’appli', installFree: 'Installer l’appli gratuite', menu: 'Menu', theme: 'Clair ou sombre',
    skip: 'Aller au contenu',
    tagline: 'La calculatrice qui répartit ta mise entre plusieurs issues ou plusieurs chevaux, pour gagner la même somme quel que soit le résultat.',
    footApp: 'L’appli', footLearn: 'Apprendre', footBrand: 'Equilibet',
    footLinks: { calc: 'Calculatrice en ligne', android: 'Installer sur Android', iphone: 'Installer sur iPhone', pc: 'Installer sur ordinateur', play: 'Google Play' },
    contact: 'Contact', legal: 'Mentions légales et confidentialité',
    rg: 'Les jeux d’argent sont interdits aux mineurs. Jouer comporte des risques : endettement, dépendance… Besoin d’aide ?',
    rgHelp: 'Joueurs Info Service : 09 74 75 13 13 (appel non surtaxé), joueurs-info-service.fr',
    rgUrl: 'https://www.joueurs-info-service.fr/',
    noBet: 'Equilibet ne prend aucun pari et ne garantit aucun gain : c’est un outil de calcul.',
    madeBy: 'Créé par',
    soon: 'Bientôt',
    readMin: (n: number) => `${n} min de lecture`,
    updated: 'Mis à jour le',
    by: 'Par',
    allArticles: 'Tous les articles',
    readNext: 'À lire ensuite',
    toc: 'Sommaire',
    tryIt: 'Refaire ce calcul',
    sideTitle: 'Fais ce calcul en 5 secondes',
    sideScan: 'ou scanne avec ton téléphone',
    tags: { bases: 'Les bases', sport: 'Paris sportifs', turf: 'Turf' },
    date: (d: Date) => d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })
  },
  en: {
    htmlLang: 'en', ogLocale: 'en_GB',
    nav: { home: 'Home', calc: 'Calculator', articles: 'Articles', about: 'About' },
    install: 'Get the app', installFree: 'Get the free app', menu: 'Menu', theme: 'Light or dark',
    skip: 'Skip to content',
    tagline: 'The calculator that splits your stake across several outcomes or horses, so you win the same amount whatever the result.',
    footApp: 'The app', footLearn: 'Learn', footBrand: 'Equilibet',
    footLinks: { calc: 'Online calculator', android: 'Install on Android', iphone: 'Install on iPhone', pc: 'Install on a computer', play: 'Google Play' },
    contact: 'Contact', legal: 'Legal notice and privacy',
    rg: 'Gambling is for adults only and carries risks, including debt and addiction. Need help?',
    rgHelp: 'UK: GamCare, 0808 8020 133 (free, 24/7), gamcare.org.uk',
    rgUrl: 'https://www.gamcare.org.uk/',
    noBet: 'Equilibet takes no bets and guarantees no winnings: it is a calculation tool.',
    madeBy: 'Made by',
    soon: 'Coming soon',
    readMin: (n: number) => `${n} min read`,
    updated: 'Updated',
    by: 'By',
    allArticles: 'All articles',
    readNext: 'Read next',
    toc: 'Contents',
    tryIt: 'Try this example',
    sideTitle: 'Do this sum in 5 seconds',
    sideScan: 'or scan with your phone',
    tags: { bases: 'Basics', sport: 'Sports betting', turf: 'Horse racing' },
    date: (d: Date) => d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
  }
};

export const other = (l: Lang): Lang => (l === 'fr' ? 'en' : 'fr');
