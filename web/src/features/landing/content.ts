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
