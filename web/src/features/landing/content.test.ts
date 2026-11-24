import { describe, expect, it } from 'vitest';
import { HERO } from './content';

describe('content', () => {
  it('HERO har texterna i 7.1', () => {
    expect(HERO).toEqual({
      title: 'Boka föreningens lokaler utan krångel',
      lead: 'Grannbo låter boende i bostadsrättsföreningen boka tvättstuga, bastu och festlokal, med föreningens egna regler inbyggda.',
      primaryCta: { label: 'Testa demon', to: '/demo' },
      secondaryCta: { label: 'Se hur det fungerar', href: '#sa-fungerar-det' },
      pauseLabel: 'Pausa bakgrundsvideon',
      playLabel: 'Spela upp bakgrundsvideon',
    });
  });
});
