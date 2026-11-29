import { describe, expect, it } from 'vitest';
import {
  FAQ,
  FOR_BOARD,
  HERO,
  HOW_IT_WORKS_TITLE,
  MOBILE_APP,
  PREMISES,
  PREMISES_TITLE,
  PRICING,
  STEPS,
} from './content';

describe('content', () => {
  it('HERO har texterna i 7.1', () => {
    expect(HERO).toEqual({
      title: 'Boka föreningens lokaler utan krångel',
      lead: 'Grannbo låter boende i bostadsrättsföreningen boka tvättstuga, bastu och festlokal, med föreningens egna regler inbyggda.',
      secondaryCta: { label: 'Se hur det fungerar', href: '#sa-fungerar-det' },
      pauseLabel: 'Pausa bakgrundsvideon',
      playLabel: 'Spela upp bakgrundsvideon',
    });
  });

  it('STEPS har texterna i 7.2', () => {
    expect(STEPS).toEqual([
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
    ]);
  });

  it('HOW_IT_WORKS_TITLE är Så fungerar det', () => {
    expect(HOW_IT_WORKS_TITLE).toBe('Så fungerar det');
  });

  it('PREMISES har värdena i 7.3', () => {
    expect(PREMISES).toEqual([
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
    ]);
  });

  it('PREMISES_TITLE är Lokalerna', () => {
    expect(PREMISES_TITLE).toBe('Lokalerna');
  });

  it('FOR_BOARD har texterna i 7.4', () => {
    expect(FOR_BOARD).toEqual({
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
      caption:
        'Illustration. Bilden visar hur adminpanelen är tänkt att se ut.',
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
    });
  });

  it('MOBILE_APP har texterna i 7.5', () => {
    expect(MOBILE_APP).toEqual({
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
    });
  });

  it('PRICING har texterna i 7.6', () => {
    expect(PRICING).toEqual({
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
          features: [
            'Upp till 150 lägenheter',
            'BankID',
            'Mobilapp med notiser',
          ],
        },
        {
          name: 'Fastighetsägare',
          price: 'Pris på förfrågan',
          features: ['Flera föreningar', 'Gemensam administration'],
        },
      ],
    });
  });
  it('FAQ har texterna i 7.7', () => {
    expect(FAQ).toEqual({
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
          question:
            'När kan jag boka nästa veckas pass i tvättstugan och bastun?',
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
    });
  });
});
