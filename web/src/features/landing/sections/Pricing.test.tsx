import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Pricing } from './Pricing';

const INTRO =
  'Exempel på prissättning för en fiktiv produkt. Det går inte att köpa eller betala något.';

function classSet(element: Element | null): string[] {
  if (element === null) throw new Error('Inget element.');
  return (element.getAttribute('class') ?? '').split(' ').sort();
}

function sorted(list: string[]): string[] {
  return [...list].sort();
}

function region(): HTMLElement {
  return screen.getByRole('region', { name: 'Prisplan' });
}

function tierList(): Element {
  const list = region().querySelector('ul');
  if (list === null) throw new Error('Ingen lista.');
  return list;
}

function cards(): Element[] {
  return Array.from(tierList().children);
}

describe('Pricing', () => {
  it('rubriken är h2 Prisplan', () => {
    render(<Pricing />);
    expect(
      screen.getByRole('heading', { level: 2, name: 'Prisplan' }),
    ).toBeInTheDocument();
  });

  it('sektionen heter som rubriken', () => {
    render(<Pricing />);
    expect(region()).toBeInTheDocument();
  });

  it('Badge Exempel står efter rubriken', () => {
    render(<Pricing />);
    const heading = screen.getByRole('heading', { level: 2 });
    expect(heading.textContent).toBe('Prisplan');
    const badge = heading.nextElementSibling;
    expect(badge?.tagName).toBe('SPAN');
    expect(badge?.textContent).toBe('Exempel');
  });

  it('visar exempeltexten', () => {
    render(<Pricing />);
    expect(screen.getByText(INTRO)).toBeInTheDocument();
  });

  it('nivåerna är kort i en lista', () => {
    render(<Pricing />);
    expect(tierList().tagName).toBe('UL');
    expect(cards().map((card) => [card.tagName, card.children.length])).toEqual(
      [
        ['LI', 3],
        ['LI', 3],
        ['LI', 3],
      ],
    );
  });

  it('namnen är h3 i tabellens ordning', () => {
    render(<Pricing />);
    expect(
      cards().map((card) => [
        card.children[0]?.tagName,
        card.children[0]?.textContent,
      ]),
    ).toEqual([
      ['H3', 'Bas'],
      ['H3', 'Förening'],
      ['H3', 'Fastighetsägare'],
    ]);
  });

  it('priserna i tabellens ordning', () => {
    render(<Pricing />);
    expect(
      cards().map((card) => [
        card.children[1]?.tagName,
        card.children[1]?.textContent,
      ]),
    ).toEqual([
      ['P', '490 kr/mån'],
      ['P', '990 kr/mån'],
      ['P', 'Pris på förfrågan'],
    ]);
  });

  it('punkterna i tabellens ordning', () => {
    render(<Pricing />);
    expect(
      cards().map((card) => [
        card.children[2]?.tagName,
        Array.from(
          card.children[2]?.children ?? [],
          (item) => item.textContent,
        ),
      ]),
    ).toEqual([
      ['UL', ['Upp till 30 lägenheter', 'Alla lokaler']],
      ['UL', ['Upp till 150 lägenheter', 'BankID', 'Mobilapp med notiser']],
      ['UL', ['Flera föreningar', 'Gemensam administration']],
    ]);
  });

  it('sektionen har ingen länk och ingen knapp', () => {
    render(<Pricing />);
    expect(within(region()).queryAllByRole('link')).toHaveLength(0);
    expect(within(region()).queryAllByRole('button')).toHaveLength(0);
  });

  it('ingen form och ingen input i sektionen', () => {
    render(<Pricing />);
    expect(region().querySelectorAll('form')).toHaveLength(0);
    expect(region().querySelectorAll('input')).toHaveLength(0);
  });

  it('sektionen har sina klasser', () => {
    render(<Pricing />);
    expect(classSet(region())).toEqual(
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

  it('rubrikraden har sina klasser', () => {
    render(<Pricing />);
    expect(
      classSet(screen.getByRole('heading', { level: 2 }).parentElement),
    ).toEqual(sorted(['flex', 'flex-wrap', 'items-center', 'gap-3']));
  });

  it('rubriken har sina klasser', () => {
    render(<Pricing />);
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

  it('Badge har sina klasser', () => {
    render(<Pricing />);
    expect(
      classSet(screen.getByRole('heading', { level: 2 }).nextElementSibling),
    ).toEqual(
      sorted([
        'inline-block',
        'rounded-sm',
        'px-2',
        'py-0.5',
        'text-sm',
        'font-medium',
        'bg-accent-100',
        'text-accent-700',
      ]),
    );
  });

  it('exempeltexten har sina klasser', () => {
    render(<Pricing />);
    expect(classSet(screen.getByText(INTRO))).toEqual(
      sorted(['mt-4', 'text-lg', 'text-neutral-600']),
    );
  });

  it('listan har sina klasser', () => {
    render(<Pricing />);
    expect(classSet(tierList())).toEqual(
      sorted(['mt-10', 'grid', 'gap-8', 'md:grid-cols-3']),
    );
  });

  it('korten har sina klasser', () => {
    render(<Pricing />);
    expect(cards()).toHaveLength(3);
    for (const card of cards()) {
      expect(classSet(card)).toEqual(
        sorted([
          'rounded-lg',
          'border',
          'border-neutral-300',
          'bg-white',
          'p-5',
          'flex',
          'flex-col',
          'gap-4',
        ]),
      );
    }
  });

  it('namnen har sina klasser', () => {
    render(<Pricing />);
    for (const card of cards()) {
      expect(classSet(card.children[0] ?? null)).toEqual(
        sorted([
          'font-heading',
          'text-xl',
          'font-semibold',
          'text-primary-900',
        ]),
      );
    }
  });

  it('priserna har sina klasser', () => {
    render(<Pricing />);
    for (const card of cards()) {
      expect(classSet(card.children[1] ?? null)).toEqual(
        sorted(['text-2xl', 'font-semibold', 'text-primary-900']),
      );
    }
  });

  it('punktlistorna har sina klasser', () => {
    render(<Pricing />);
    for (const card of cards()) {
      expect(classSet(card.children[2] ?? null)).toEqual(
        sorted(['list-disc', 'space-y-2', 'pl-5', 'text-neutral-600']),
      );
    }
  });
});
