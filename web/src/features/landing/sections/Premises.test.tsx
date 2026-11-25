import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Premises } from './Premises';

const NAMES = ['Tvättstuga', 'Bastu', 'Festlokal'];
const ALTS = [
  'Illustration av tvättstugan',
  'Illustration av bastun',
  'Illustration av festlokalen',
];
const SIZES = '(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw';

function classSet(element: Element): string[] {
  return (element.getAttribute('class') ?? '').split(' ').sort();
}

function sorted(list: string[]): string[] {
  return [...list].sort();
}

function cards(): HTMLElement[] {
  return within(screen.getByRole('list')).getAllByRole('listitem');
}

function cardNamed(name: string): HTMLElement {
  const card = cards().find(
    (item) =>
      within(item).getByRole('heading', { level: 3 }).textContent === name,
  );
  if (card === undefined) throw new Error(`Inget kort heter ${name}.`);
  return card;
}

function rulePairs(card: HTMLElement): [string | null, string | null][] {
  const dl = card.querySelector('dl');
  if (dl === null) throw new Error('Ingen dl renderades.');
  return [...dl.querySelectorAll(':scope > div')].map((pair) => [
    pair.querySelector('dt')?.textContent ?? null,
    pair.querySelector('dd')?.textContent ?? null,
  ]);
}

function images(): HTMLElement[] {
  return cards().map((card) => within(card).getByRole('img'));
}

function bodyOf(card: HTMLElement): Element {
  const body = within(card).getByRole('heading', { level: 3 }).parentElement;
  if (body === null) throw new Error('Inget innehåll renderades.');
  return body;
}

function dlOf(card: HTMLElement): Element {
  const dl = card.querySelector('dl');
  if (dl === null) throw new Error('Ingen dl renderades.');
  return dl;
}

describe('Premises', () => {
  it('rubriken är h2 Lokalerna', () => {
    render(<Premises />);
    expect(
      screen.getByRole('heading', { level: 2, name: 'Lokalerna' }),
    ).toBeInTheDocument();
  });

  it('sektionen heter som rubriken', () => {
    render(<Premises />);
    expect(
      screen.getByRole('region', { name: 'Lokalerna' }),
    ).toBeInTheDocument();
  });

  it('tre kort i en lista i rätt ordning', () => {
    render(<Premises />);
    expect(screen.getByRole('list').tagName).toBe('UL');
    expect(cards()).toHaveLength(3);
    expect(cards().map((card) => card.tagName)).toEqual(['LI', 'LI', 'LI']);
    expect(
      screen
        .getAllByRole('heading', { level: 3 })
        .map((heading) => heading.textContent),
    ).toEqual(NAMES);
  });

  it('reglerna för Tvättstuga', () => {
    render(<Premises />);
    expect(rulePairs(cardNamed('Tvättstuga'))).toEqual([
      [
        'Pass',
        'Fasta: 07\u201310, 10\u201313, 13\u201316, 16\u201319, 19\u201322',
      ],
      ['Kvot', 'Max 2 pass/vecka per lägenhet'],
      [
        'Bokningsfönster',
        'Veckovis. Bokningen för nästa vecka öppnar på söndagen.',
      ],
      ['Avbokning', 'Senast 1 h innan'],
      ['Special', 'Bokat pass gäller hela passet, inget släpps automatiskt'],
    ]);
  });

  it('reglerna för Bastu', () => {
    render(<Premises />);
    expect(rulePairs(cardNamed('Bastu'))).toEqual([
      ['Pass', '1 h, 16\u201322'],
      ['Kvot', 'Max 1/dag, 3/vecka'],
      [
        'Bokningsfönster',
        'Veckovis. Bokningen för nästa vecka öppnar på söndagen.',
      ],
      ['Avbokning', 'Senast 2 h innan'],
      ['Special', 'Pass märkta Dam / Herr / Gemensamt'],
    ]);
  });

  it('reglerna för Festlokal', () => {
    render(<Premises />);
    expect(rulePairs(cardNamed('Festlokal'))).toEqual([
      ['Pass', 'Heldag eller kväll (till 01:00)'],
      ['Kvot', 'Max 1 per månad'],
      ['Bokningsfönster', 'Högst 3 mån fram, minst 7 dagar innan'],
      ['Avbokning', 'Senast 14 dagar innan'],
      ['Special', 'Kräver godkännande av styrelsen; städkontroll efteråt'],
    ]);
  });

  it('varje kort har sin bild', () => {
    render(<Premises />);
    expect(images().map((img) => img.getAttribute('alt'))).toEqual(ALTS);
    expect(images().map((img) => img.getAttribute('src'))).toEqual([
      '/media/premises/laundry-800.jpg',
      '/media/premises/sauna-800.jpg',
      '/media/premises/party-room-800.jpg',
    ]);
  });

  it('bildernas srcset har 480, 800 och 1200 för varje format', () => {
    render(<Premises />);
    const first = cards()[0];
    const [avif, webp] = [...first.querySelectorAll('source')];
    expect(avif.getAttribute('srcset')).toBe(
      '/media/premises/laundry-480.avif 480w, /media/premises/laundry-800.avif 800w, /media/premises/laundry-1200.avif 1200w',
    );
    expect(webp.getAttribute('srcset')).toBe(
      '/media/premises/laundry-480.webp 480w, /media/premises/laundry-800.webp 800w, /media/premises/laundry-1200.webp 1200w',
    );
    expect(within(first).getByRole('img').getAttribute('srcset')).toBe(
      '/media/premises/laundry-480.jpg 480w, /media/premises/laundry-800.jpg 800w, /media/premises/laundry-1200.jpg 1200w',
    );
  });

  it('bilden har sizes, width och height', () => {
    render(<Premises />);
    for (const img of images()) {
      expect(img.getAttribute('sizes')).toBe(SIZES);
      expect(img.getAttribute('width')).toBe('1200');
      expect(img.getAttribute('height')).toBe('800');
    }
  });

  it('sektionen har sina klasser', () => {
    render(<Premises />);
    expect(classSet(screen.getByRole('region', { name: 'Lokalerna' }))).toEqual(
      sorted([
        'mx-auto',
        'max-w-content',
        'px-4',
        'py-16',
        'md:px-8',
        'md:py-24',
      ]),
    );
  });

  it('rubriken har sina klasser', () => {
    render(<Premises />);
    expect(classSet(screen.getByRole('heading', { level: 2 }))).toEqual(
      sorted([
        'font-heading',
        'text-3xl',
        'font-semibold',
        'text-primary-900',
        'md:text-4xl',
      ]),
    );
  });

  it('listan har sina klasser', () => {
    render(<Premises />);
    expect(classSet(screen.getByRole('list'))).toEqual(
      sorted(['mt-10', 'grid', 'gap-8', 'md:grid-cols-2', 'lg:grid-cols-3']),
    );
  });

  it('korten har sina klasser', () => {
    render(<Premises />);
    for (const card of cards()) {
      expect(classSet(card)).toEqual(
        sorted([
          'rounded-lg',
          'border',
          'border-neutral-300',
          'bg-white',
          'flex',
          'flex-col',
          'overflow-hidden',
        ]),
      );
    }
  });

  it('bilderna har sina klasser', () => {
    render(<Premises />);
    for (const img of images()) {
      expect(classSet(img)).toEqual(
        sorted(['aspect-[3/2]', 'w-full', 'object-cover']),
      );
    }
  });

  it('kortens innehåll har sina klasser', () => {
    render(<Premises />);
    for (const card of cards()) {
      expect(classSet(bodyOf(card))).toEqual(
        sorted(['flex', 'flex-col', 'gap-4', 'p-5']),
      );
    }
  });

  it('kortnamnen har sina klasser', () => {
    render(<Premises />);
    for (const heading of screen.getAllByRole('heading', { level: 3 })) {
      expect(classSet(heading)).toEqual(
        sorted([
          'font-heading',
          'text-xl',
          'font-semibold',
          'text-primary-900',
        ]),
      );
    }
  });

  it('regellistorna har sina klasser', () => {
    render(<Premises />);
    for (const card of cards()) {
      expect(classSet(dlOf(card))).toEqual(
        sorted(['flex', 'flex-col', 'gap-3']),
      );
    }
  });

  it('regelnamnen har sina klasser', () => {
    render(<Premises />);
    for (const card of cards()) {
      const labels = card.querySelectorAll('dt');
      expect(labels).toHaveLength(5);
      for (const label of labels) {
        expect(classSet(label)).toEqual(
          sorted(['text-sm', 'font-medium', 'text-primary-900']),
        );
      }
    }
  });

  it('regelvärdena har sina klasser', () => {
    render(<Premises />);
    for (const card of cards()) {
      const values = card.querySelectorAll('dd');
      expect(values).toHaveLength(5);
      for (const value of values) {
        expect(classSet(value)).toEqual(['text-neutral-600']);
      }
    }
  });
});
