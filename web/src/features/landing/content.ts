export const HERO = {
  title: 'Boka föreningens lokaler utan krångel',
  lead: 'Grannbo låter boende i bostadsrättsföreningen boka tvättstuga, bastu och festlokal, med föreningens egna regler inbyggda.',
  secondaryCta: { label: 'Se hur det fungerar', href: '#sa-fungerar-det' },
  pauseLabel: 'Pausa bakgrundsvideon',
  playLabel: 'Spela upp bakgrundsvideon',
} as const;

export type SectionId =
  | 'sa-fungerar-det'
  | 'lokalerna'
  | 'for-styrelsen'
  | 'mobilappen'
  | 'prisplan'
  | 'vanliga-fragor';

export interface Step {
  title: string;
  text: string;
  icon: 'bankid-login' | 'choose-premise' | 'book';
}

export const HOW_IT_WORKS_TITLE = 'Så fungerar det';

export const STEPS: readonly Step[] = [
  {
    title: 'Logga in med BankID',
    text: 'Du identifierar dig med BankID och kopplas till din lägenhet.',
    icon: 'bankid-login',
  },
  {
    title: 'Välj lokal',
    text: 'Tvättstuga, bastu eller festlokal. Du ser direkt vilka pass som är lediga.',
    icon: 'choose-premise',
  },
  {
    title: 'Boka',
    text: 'Välj ett pass och bekräfta. Bryter bokningen mot en regel får du veta varför.',
    icon: 'book',
  },
];

export type PremiseId = 'laundry' | 'sauna' | 'party-room';

export interface PremiseRule {
  label: 'Pass' | 'Kvot' | 'Bokningsfönster' | 'Avbokning' | 'Special';
  value: string;
}

export interface Premise {
  id: PremiseId;
  name: string;
  imageBasePath: string;
  imageAlt: string;
  rules: readonly PremiseRule[];
}

export const PREMISES_TITLE = 'Lokalerna';

export const PREMISES: readonly Premise[] = [
  {
    id: 'laundry',
    name: 'Tvättstuga',
    imageBasePath: '/media/premises/laundry',
    imageAlt: 'Illustration av tvättstugan',
    rules: [
      {
        label: 'Pass',
        value:
          'Fasta: 07\u201310, 10\u201313, 13\u201316, 16\u201319, 19\u201322',
      },
      { label: 'Kvot', value: 'Max 2 pass/vecka per lägenhet' },
      {
        label: 'Bokningsfönster',
        value: 'Veckovis. Bokningen för nästa vecka öppnar på söndagen.',
      },
      { label: 'Avbokning', value: 'Senast 1 h innan' },
      {
        label: 'Special',
        value: 'Bokat pass gäller hela passet, inget släpps automatiskt',
      },
    ],
  },
  {
    id: 'sauna',
    name: 'Bastu',
    imageBasePath: '/media/premises/sauna',
    imageAlt: 'Illustration av bastun',
    rules: [
      { label: 'Pass', value: '1 h, 16\u201322' },
      { label: 'Kvot', value: 'Max 1/dag, 3/vecka' },
      {
        label: 'Bokningsfönster',
        value: 'Veckovis. Bokningen för nästa vecka öppnar på söndagen.',
      },
      { label: 'Avbokning', value: 'Senast 2 h innan' },
      { label: 'Special', value: 'Pass märkta Dam / Herr / Gemensamt' },
    ],
  },
  {
    id: 'party-room',
    name: 'Festlokal',
    imageBasePath: '/media/premises/party-room',
    imageAlt: 'Illustration av festlokalen',
    rules: [
      { label: 'Pass', value: 'Heldag eller kväll (till 01:00)' },
      { label: 'Kvot', value: 'Max 1 per månad' },
      {
        label: 'Bokningsfönster',
        value: 'Högst 3 mån fram, minst 7 dagar innan',
      },
      { label: 'Avbokning', value: 'Senast 14 dagar innan' },
      {
        label: 'Special',
        value: 'Kräver godkännande av styrelsen; städkontroll efteråt',
      },
    ],
  },
];

export interface BoardIllustration {
  label: string;
  title: string;
  rows: readonly string[];
}

export interface ForBoardContent {
  title: string;
  intro: string;
  features: readonly string[];
  badge: string;
  caption: string;
  illustrations: readonly BoardIllustration[];
}

export const FOR_BOARD: ForBoardContent = {
  title: 'För styrelsen',
  intro:
    'Styrelsen ställer in reglerna för varje lokal, godkänner bokningar av festlokalen och når alla boende med utskick.',
  features: [
    'Regler per lokal: kvoter, bokningsfönster och avbokningstid',
    'Godkännande av bokningar av festlokalen',
    'Bilder per lokal',
    'Utskick till alla boende',
  ],
  badge: 'Illustration',
  caption: 'Illustration. Bilden visar hur adminpanelen är tänkt att se ut.',
  illustrations: [
    {
      label: 'Illustration av adminpanelen: regler för tvättstugan',
      title: 'Regler: Tvättstuga',
      rows: ['Max 2 pass/vecka per lägenhet', 'Senast 1 h innan'],
    },
    {
      label:
        'Illustration av adminpanelen: bokningar som väntar på godkännande',
      title: 'Väntar på godkännande',
      rows: ['Festlokal, Lgh 1104'],
    },
  ],
};

export interface NotificationExample {
  title: 'Grannbo';
  body: string;
}

export interface MobileAppContent {
  title: string;
  intro: string;
  badge: string;
  label: string;
  caption: string;
  notifications: readonly NotificationExample[];
}

export const MOBILE_APP: MobileAppContent = {
  title: 'Mobilappen',
  intro:
    'Boka, se dina bokningar och avboka från mobilen. Appen påminner dig innan ditt pass och säger till när ett tvättpass blir ledigt.',
  badge: 'Illustration',
  label: 'Illustration av mobilappen med notiser',
  caption: 'Illustration av appen.',
  notifications: [
    { title: 'Grannbo', body: 'Ett tvättpass har blivit ledigt i dag' },
    {
      title: 'Grannbo',
      body: 'Nu kan du boka tvättstuga och bastu för nästa vecka',
    },
    { title: 'Grannbo', body: 'Din bokning av festlokalen är godkänd' },
  ],
};

export interface PricingTier {
  name: 'Bas' | 'Förening' | 'Fastighetsägare';
  price: string;
  features: readonly string[];
}

export interface PricingContent {
  title: string;
  badge: string;
  intro: string;
  tiers: readonly PricingTier[];
}

export const PRICING: PricingContent = {
  title: 'Prisplan',
  badge: 'Exempel',
  intro:
    'Exempel på prissättning för en fiktiv produkt. Det går inte att köpa eller betala något.',
  tiers: [
    {
      name: 'Bas',
      price: '490 kr/mån',
      features: ['Upp till 30 lägenheter', 'Alla lokaler'],
    },
    {
      name: 'Förening',
      price: '990 kr/mån',
      features: ['Upp till 150 lägenheter', 'BankID', 'Mobilapp med notiser'],
    },
    {
      name: 'Fastighetsägare',
      price: 'Pris på förfrågan',
      features: ['Flera föreningar', 'Gemensam administration'],
    },
  ],
};

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface FaqContent {
  title: string;
  items: readonly FaqItem[];
}

export const FAQ: FaqContent = {
  title: 'Vanliga frågor',
  items: [
    {
      id: 'vad-ar-grannbo',
      question: 'Vad är Grannbo?',
      answer:
        'Grannbo är ett bokningssystem där boende i en bostadsrättsförening bokar gemensamma lokaler: tvättstuga, bastu och festlokal. Det är ett portfolioprojekt, och demoföreningen Brf Solgläntan är fiktiv.',
    },
    {
      id: 'logga-in',
      question: 'Hur loggar jag in?',
      answer:
        'Med BankID. Inloggningen öppnar i en senare version av Grannbo, och då kan den som vill prova utan BankID logga in som boende eller som styrelse i demoföreningen.',
    },
    {
      id: 'nasta-vecka',
      question: 'När kan jag boka nästa veckas pass i tvättstugan och bastun?',
      answer:
        'Tvättstuga och bastu bokas en vecka i taget, måndag till söndag. Bokningen för nästa vecka öppnar på söndagen innan veckan börjar, i demoföreningen söndag kl. 00:00. Styrelsen kan ändra veckodag och klockslag.',
    },
    {
      id: 'samma-pass',
      question: 'Kan två boende boka samma pass?',
      answer:
        'Nej. Ett pass kan bara bokas en gång. Försöker två boka samma pass samtidigt lyckas bara den ena bokningen.',
    },
    {
      id: 'per-lagenhet',
      question: 'Gäller kvoterna per person?',
      answer:
        'Nej, kvoter och regler gäller per lägenhet. I demoföreningen får varje lägenhet till exempel boka högst 2 tvättpass per vecka.',
    },
    {
      id: 'festlokalen',
      question: 'Hur bokar jag festlokalen?',
      answer:
        'Festlokalen bokas högst 3 månader och minst 7 dagar i förväg, och styrelsen behöver godkänna bokningen. Avbokning går senast 14 dagar innan.',
    },
    {
      id: 'andra-regler',
      question: 'Kan styrelsen ändra reglerna?',
      answer:
        'Ja. Styrelsen ställer in reglerna per lokal i adminpanelen, till exempel kvoter, bokningsfönster och avbokningstid.',
    },
    {
      id: 'kostnad',
      question: 'Kostar det något?',
      answer:
        'Grannbo är ett portfolioprojekt. Prisplanen på sidan är ett exempel för en fiktiv produkt, och det går inte att betala för något.',
    },
    {
      id: 'appen',
      question: 'Finns det en app?',
      answer:
        'Ja, en mobilapp för boende med bokning, avbokning och push-notiser, till exempel en påminnelse 30 min innan passet.',
    },
  ],
};
