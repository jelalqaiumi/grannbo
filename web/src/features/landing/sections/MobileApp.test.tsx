import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { MobileApp } from './MobileApp';

const INTRO =
  'Boka, se dina bokningar och avboka från mobilen. Appen påminner dig innan ditt pass och säger till när ett tvättpass blir ledigt.';

function classSet(element: Element | null): string[] {
  if (element === null) throw new Error('Inget element.');
  return (element.getAttribute('class') ?? '').split(' ').sort();
}

function sorted(list: string[]): string[] {
  return [...list].sort();
}

function phone(): HTMLElement {
  return screen.getByRole('img');
}

function notificationList(): Element {
  const list = phone().firstElementChild?.firstElementChild;
  if (list === null || list === undefined) {
    throw new Error('Ingen notislista.');
  }
  return list;
}

function notifications(): Element[] {
  return Array.from(notificationList().children);
}

describe('MobileApp', () => {
  it('rubriken är h2 Mobilappen', () => {
    render(<MobileApp />);
    expect(
      screen.getByRole('heading', { level: 2, name: 'Mobilappen' }),
    ).toBeInTheDocument();
  });

  it('sektionen heter som rubriken', () => {
    render(<MobileApp />);
    expect(
      screen.getByRole('region', { name: 'Mobilappen' }),
    ).toBeInTheDocument();
  });

  it('visar ingressen', () => {
    render(<MobileApp />);
    expect(screen.getByText(INTRO)).toBeInTheDocument();
  });

  it('mockupen har role img och aria-label', () => {
    render(<MobileApp />);
    const images = screen.getAllByRole('img');
    expect(images).toHaveLength(1);
    expect(images[0].getAttribute('aria-label')).toBe(
      'Illustration av mobilappen med notiser',
    );
  });

  it('notiserna har titeln Grannbo och sina texter', () => {
    render(<MobileApp />);
    expect(
      Array.from(notificationList().children, (card) => [
        card.firstElementChild?.textContent,
        card.lastElementChild?.textContent,
      ]),
    ).toEqual([
      ['Grannbo', 'Ett tvättpass har blivit ledigt i dag'],
      ['Grannbo', 'Nu kan du boka tvättstuga och bastu för nästa vecka'],
      ['Grannbo', 'Din bokning av festlokalen är godkänd'],
    ]);
  });

  it('figuren har Badge Illustration och bildtexten', () => {
    render(<MobileApp />);
    const figures = screen.getAllByRole('figure');
    expect(figures).toHaveLength(1);
    expect(figures[0].firstElementChild?.textContent).toBe('Illustration');
    const last = figures[0].lastElementChild;
    expect(last?.tagName).toBe('FIGCAPTION');
    expect(last?.textContent).toBe('Illustration av appen.');
  });

  it('ingen img i sektionen', () => {
    render(<MobileApp />);
    const section = screen.getByRole('region', { name: 'Mobilappen' });
    expect(section.querySelectorAll('img')).toHaveLength(0);
  });

  it('sektionen har sina klasser', () => {
    render(<MobileApp />);
    expect(
      classSet(screen.getByRole('region', { name: 'Mobilappen' })),
    ).toEqual(
      sorted([
        'mx-auto',
        'grid',
        'max-w-content',
        'items-center',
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
    render(<MobileApp />);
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
    render(<MobileApp />);
    expect(classSet(screen.getByText(INTRO))).toEqual(
      sorted(['mt-4', 'text-lg', 'text-neutral-600']),
    );
  });

  it('telefonen har sina klasser', () => {
    render(<MobileApp />);
    expect(classSet(phone())).toEqual(
      sorted([
        'mx-auto',
        'w-full',
        'max-w-xs',
        'rounded-xl',
        'border-8',
        'border-primary-900',
        'bg-primary-100',
        'px-4',
        'py-8',
      ]),
    );
  });

  it('notislistan har sina klasser', () => {
    render(<MobileApp />);
    expect(classSet(notificationList())).toEqual(
      sorted(['flex', 'flex-col', 'gap-3']),
    );
  });

  it('notiserna har sina klasser', () => {
    render(<MobileApp />);
    expect(notifications()).toHaveLength(3);
    for (const card of notifications()) {
      expect(classSet(card)).toEqual(sorted(['rounded-lg', 'bg-white', 'p-3']));
    }
  });

  it('notisrubrikerna har sina klasser', () => {
    render(<MobileApp />);
    for (const card of notifications()) {
      expect(classSet(card.firstElementChild)).toEqual(
        sorted(['text-sm', 'font-semibold', 'text-primary-900']),
      );
    }
  });

  it('notistexterna har sina klasser', () => {
    render(<MobileApp />);
    for (const card of notifications()) {
      expect(classSet(card.lastElementChild)).toEqual(
        sorted(['text-sm', 'text-primary-900']),
      );
    }
  });
});
