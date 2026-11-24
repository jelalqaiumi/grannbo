import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { HowItWorks } from './HowItWorks';

const TITLES = ['Logga in med BankID', 'Välj lokal', 'Boka'];
const TEXTS = [
  'Du identifierar dig med BankID och kopplas till din lägenhet.',
  'Tvättstuga, bastu eller festlokal. Du ser direkt vilka pass som är lediga.',
  'Välj ett pass och bekräfta. Bryter bokningen mot en regel får du veta varför.',
];
const ICON_PATHS = [
  'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 20a8 8 0 0 1 16 0',
  'M6 21V4h12v17M3 21h18M14 12h.01',
  'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4M9 15l2 2 4-4',
];

function classSet(element: Element): string[] {
  return (element.getAttribute('class') ?? '').split(' ').sort();
}

function sorted(list: string[]): string[] {
  return [...list].sort();
}

function steps(): HTMLElement[] {
  return within(screen.getByRole('list')).getAllByRole('listitem');
}

function iconBoxOf(step: HTMLElement): Element {
  const box = step.querySelector('svg')?.parentElement;
  if (box === null || box === undefined)
    throw new Error('Ingen ikon renderades.');
  return box;
}

describe('HowItWorks', () => {
  it('rubriken är h2 Så fungerar det', () => {
    render(<HowItWorks />);
    expect(
      screen.getByRole('heading', { level: 2, name: 'Så fungerar det' }),
    ).toBeInTheDocument();
  });

  it('sektionen heter som rubriken', () => {
    render(<HowItWorks />);
    expect(
      screen.getByRole('region', { name: 'Så fungerar det' }),
    ).toBeInTheDocument();
  });

  it('tre steg i en ordnad lista i rätt ordning', () => {
    render(<HowItWorks />);
    expect(screen.getByRole('list').tagName).toBe('OL');
    expect(steps()).toHaveLength(3);
    expect(
      steps().map(
        (step) => within(step).getByRole('heading', { level: 3 }).textContent,
      ),
    ).toEqual(TITLES);
  });

  it('stegens texter', () => {
    render(<HowItWorks />);
    expect(steps().map((step) => step.querySelector('p')?.textContent)).toEqual(
      TEXTS,
    );
  });

  it('varje steg har sin ikon', () => {
    render(<HowItWorks />);
    expect(
      steps().map((step) => step.querySelector('path')?.getAttribute('d')),
    ).toEqual(ICON_PATHS);
  });

  it('sektionen har sina klasser', () => {
    render(<HowItWorks />);
    expect(
      classSet(screen.getByRole('region', { name: 'Så fungerar det' })),
    ).toEqual(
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
    render(<HowItWorks />);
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
    render(<HowItWorks />);
    expect(classSet(screen.getByRole('list'))).toEqual(
      sorted(['mt-10', 'grid', 'gap-8', 'md:grid-cols-3']),
    );
  });

  it('stegen har sina klasser', () => {
    render(<HowItWorks />);
    for (const step of steps()) {
      expect(classSet(step)).toEqual(sorted(['flex', 'flex-col', 'gap-3']));
    }
  });

  it('ikonrutan har sina klasser', () => {
    render(<HowItWorks />);
    for (const step of steps()) {
      expect(classSet(iconBoxOf(step))).toEqual(
        sorted([
          'flex',
          'h-14',
          'w-14',
          'items-center',
          'justify-center',
          'rounded-full',
          'bg-primary-100',
          'text-primary-900',
        ]),
      );
    }
  });

  it('stegrubrikerna har sina klasser', () => {
    render(<HowItWorks />);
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

  it('stegtexterna har sina klasser', () => {
    render(<HowItWorks />);
    for (const step of steps()) {
      const text = step.querySelector('p');
      if (text === null) throw new Error('Ingen stegtext renderades.');
      expect(classSet(text)).toEqual(['text-neutral-600']);
    }
  });
});
