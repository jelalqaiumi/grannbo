import { describe, expect, it } from 'vitest';
import { HERO, HOW_IT_WORKS_TITLE, STEPS } from './content';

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
});
