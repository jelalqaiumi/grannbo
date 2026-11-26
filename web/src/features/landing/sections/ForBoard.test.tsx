import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ForBoard } from './ForBoard';

const CAPTION =
  'Illustration. Bilden visar hur adminpanelen är tänkt att se ut.';

function classSet(element: Element | null): string[] {
  if (element === null) throw new Error('Inget element.');
  return (element.getAttribute('class') ?? '').split(' ').sort();
}

function sorted(list: string[]): string[] {
  return [...list].sort();
}

function panels(): HTMLElement[] {
  return screen.getAllByRole('img');
}

function figures(): HTMLElement[] {
  return screen.getAllByRole('figure');
}

function body(panel: HTMLElement): Element {
  const content = panel.firstElementChild;
  if (content === null) throw new Error('Ytan är tom.');
  return content;
}

function panelTexts(panel: HTMLElement): (string | null)[] {
  const title = body(panel).firstElementChild;
  const rows = body(panel).lastElementChild;
  if (title === null || rows === null) throw new Error('Ytan är tom.');
  return [
    title.textContent,
    ...Array.from(rows.children, (p) => p.textContent),
  ];
}

function badgeOf(figure: HTMLElement): HTMLElement {
  return within(figure).getByText('Illustration', { exact: true });
}

function panelOf(figure: HTMLElement): HTMLElement {
  return within(figure).getByRole('img');
}

describe('ForBoard', () => {
  it('rubriken är h2 För styrelsen', () => {
    render(<ForBoard />);
    expect(
      screen.getByRole('heading', { level: 2, name: 'För styrelsen' }),
    ).toBeInTheDocument();
  });

  it('sektionen heter som rubriken', () => {
    render(<ForBoard />);
    expect(
      screen.getByRole('region', { name: 'För styrelsen' }),
    ).toBeInTheDocument();
  });

  it('visar ingressen', () => {
    render(<ForBoard />);
    expect(
      screen.getByText(
        'Styrelsen ställer in reglerna för varje lokal, godkänner bokningar av festlokalen och når alla boende med utskick.',
      ),
    ).toBeInTheDocument();
  });

  it('funktionerna i en punktlista i rätt ordning', () => {
    render(<ForBoard />);
    const lists = screen.getAllByRole('list');
    expect(lists).toHaveLength(1);
    expect(lists[0].tagName).toBe('UL');
    expect(
      screen.getAllByRole('listitem').map((item) => item.textContent),
    ).toEqual([
      'Regler per lokal: kvoter, bokningsfönster och avbokningstid',
      'Godkännande av bokningar av festlokalen',
      'Bilder per lokal',
      'Utskick till alla boende',
    ]);
  });

  it('två illustrationer med role img och aria-label', () => {
    render(<ForBoard />);
    expect(panels()).toHaveLength(2);
    expect(panels().map((panel) => panel.getAttribute('aria-label'))).toEqual([
      'Illustration av adminpanelen: regler för tvättstugan',
      'Illustration av adminpanelen: bokningar som väntar på godkännande',
    ]);
  });

  it('illustrationen för tvättstugan visar sina texter', () => {
    render(<ForBoard />);
    expect(panelTexts(panels()[0])).toEqual([
      'Regler: Tvättstuga',
      'Max 2 pass/vecka per lägenhet',
      'Senast 1 h innan',
    ]);
  });

  it('illustrationen för festlokalen visar sina texter', () => {
    render(<ForBoard />);
    expect(panelTexts(panels()[1])).toEqual([
      'Väntar på godkännande',
      'Festlokal, Lgh 1104',
    ]);
  });

  it('båda illustrationerna har Badge Illustration', () => {
    render(<ForBoard />);
    expect(figures()).toHaveLength(2);
    for (const figure of figures()) {
      const badge = badgeOf(figure);
      expect(badge.tagName).toBe('SPAN');
      expect(figure.firstElementChild).toBe(badge);
    }
  });

  it('Badge Illustration står utanför illustrationsytan', () => {
    render(<ForBoard />);
    for (const figure of figures()) {
      expect(panelOf(figure).contains(badgeOf(figure))).toBe(false);
    }
  });

  it('figurerna har bildtexten sist', () => {
    render(<ForBoard />);
    for (const figure of figures()) {
      const last = figure.lastElementChild;
      expect(last?.tagName).toBe('FIGCAPTION');
      expect(last?.textContent).toBe(CAPTION);
    }
  });

  it('ingen img i sektionen', () => {
    render(<ForBoard />);
    const section = screen.getByRole('region', { name: 'För styrelsen' });
    expect(section.querySelectorAll('img')).toHaveLength(0);
  });

  it('sektionen har sina klasser', () => {
    render(<ForBoard />);
    expect(
      classSet(screen.getByRole('region', { name: 'För styrelsen' })),
    ).toEqual(
      sorted([
        'mx-auto',
        'grid',
        'max-w-content',
        'gap-10',
        'px-4',
        'py-16',
        'md:px-8',
        'md:py-24',
        'lg:grid-cols-2',
      ]),
    );
  });

  it('rubriken har sina klasser', () => {
    render(<ForBoard />);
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

  it('ingressen har sina klasser', () => {
    render(<ForBoard />);
    expect(
      classSet(
        screen.getByText(
          'Styrelsen ställer in reglerna för varje lokal, godkänner bokningar av festlokalen och når alla boende med utskick.',
        ),
      ),
    ).toEqual(sorted(['mt-4', 'text-lg', 'text-neutral-600']));
  });

  it('listan har sina klasser', () => {
    render(<ForBoard />);
    expect(classSet(screen.getByRole('list'))).toEqual(
      sorted(['mt-6', 'list-disc', 'space-y-2', 'pl-5', 'text-primary-900']),
    );
  });

  it('figurlistan har sina klasser', () => {
    render(<ForBoard />);
    const parents = new Set(figures().map((figure) => figure.parentElement));
    expect(parents.size).toBe(1);
    expect(classSet(figures()[0].parentElement)).toEqual(
      sorted(['flex', 'flex-col', 'gap-8']),
    );
  });

  it('figurerna har sina klasser', () => {
    render(<ForBoard />);
    for (const figure of figures()) {
      expect(classSet(figure)).toEqual(
        sorted(['flex', 'flex-col', 'items-start', 'gap-3']),
      );
    }
  });

  it('illustrationerna har sina klasser', () => {
    render(<ForBoard />);
    for (const panel of panels()) {
      expect(classSet(panel)).toEqual(
        sorted([
          'w-full',
          'overflow-hidden',
          'rounded-lg',
          'border',
          'border-neutral-300',
          'bg-white',
        ]),
      );
    }
  });

  it('illustrationsrubrikerna har sina klasser', () => {
    render(<ForBoard />);
    for (const panel of panels()) {
      expect(classSet(body(panel).firstElementChild)).toEqual(
        sorted(['bg-primary-900', 'px-4', 'py-3', 'font-medium', 'text-white']),
      );
    }
  });

  it('radlistorna har sina klasser', () => {
    render(<ForBoard />);
    for (const panel of panels()) {
      expect(classSet(body(panel).lastElementChild)).toEqual(
        sorted(['flex', 'flex-col', 'divide-y', 'divide-neutral-300']),
      );
    }
  });

  it('raderna har sina klasser', () => {
    render(<ForBoard />);
    const rows = panels().flatMap((panel) =>
      Array.from(body(panel).lastElementChild?.children ?? []),
    );
    expect(rows).toHaveLength(3);
    for (const row of rows) {
      expect(classSet(row)).toEqual(
        sorted(['px-4', 'py-3', 'text-primary-900']),
      );
    }
  });

  it('bildtexterna har sina klasser', () => {
    render(<ForBoard />);
    for (const figure of figures()) {
      expect(classSet(figure.lastElementChild)).toEqual(
        sorted(['text-sm', 'text-neutral-600']),
      );
    }
  });

  it('Badge har sina klasser', () => {
    render(<ForBoard />);
    for (const figure of figures()) {
      expect(classSet(badgeOf(figure))).toEqual(
        sorted([
          'inline-block',
          'rounded-sm',
          'px-2',
          'py-0.5',
          'text-sm',
          'font-medium',
          'bg-primary-100',
          'text-primary-900',
        ]),
      );
    }
  });
});
