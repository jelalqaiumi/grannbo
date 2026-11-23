import { render, screen } from '@testing-library/react';
import { createRef } from 'react';
import { describe, expect, it } from 'vitest';
import { Badge } from './Badge';

const BASE = [
  'inline-block',
  'rounded-sm',
  'px-2',
  'py-0.5',
  'text-sm',
  'font-medium',
];
const NEUTRAL = ['bg-primary-100', 'text-primary-900'];
const ACCENT = ['bg-accent-100', 'text-accent-700'];

function classSet(element: Element): string[] {
  return (element.getAttribute('class') ?? '').split(' ').sort();
}

function expected(...groups: string[][]): string[] {
  return groups.flat().sort();
}

describe('Badge', () => {
  it('standardvärden ger variant neutral', () => {
    render(<Badge>Exempel</Badge>);
    expect(classSet(screen.getByText('Exempel'))).toEqual(
      expected(BASE, NEUTRAL),
    );
  });

  it('variant neutral ger sina klasser', () => {
    render(<Badge variant="neutral">Exempel</Badge>);
    expect(classSet(screen.getByText('Exempel'))).toEqual(
      expected(BASE, NEUTRAL),
    );
  });

  it('variant accent ger sina klasser', () => {
    render(<Badge variant="accent">Exempel</Badge>);
    expect(classSet(screen.getByText('Exempel'))).toEqual(
      expected(BASE, ACCENT),
    );
  });

  it('className sist', () => {
    render(<Badge className="mt-4">Exempel</Badge>);
    const classes = (
      screen.getByText('Exempel').getAttribute('class') ?? ''
    ).split(' ');
    expect(classes[classes.length - 1]).toBe('mt-4');
  });

  it('ref pekar på elementet', () => {
    const ref = createRef<HTMLSpanElement>();
    render(<Badge ref={ref}>Exempel</Badge>);
    expect(ref.current).toBe(screen.getByText('Exempel'));
    expect(ref.current?.tagName).toBe('SPAN');
  });

  it('visar texten', () => {
    render(<Badge>Exempel</Badge>);
    expect(screen.getByText('Exempel')).toHaveTextContent('Exempel');
  });
});
