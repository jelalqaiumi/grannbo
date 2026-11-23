import { render, screen } from '@testing-library/react';
import { createRef } from 'react';
import { describe, expect, it } from 'vitest';
import { Card } from './Card';

const DEFAULT = ['rounded-lg', 'border', 'border-neutral-300', 'bg-white'];
const ELEVATED = ['rounded-lg', 'bg-white', 'shadow-md'];

function classSet(element: Element): string[] {
  return (element.getAttribute('class') ?? '').split(' ').sort();
}

function expected(...groups: string[][]): string[] {
  return groups.flat().sort();
}

function cardOf(container: HTMLElement): Element {
  const card = container.firstElementChild;
  if (card === null) throw new Error('Inget kort renderades.');
  return card;
}

describe('Card', () => {
  it('standardvärden ger div, variant default och padding md', () => {
    const { container } = render(<Card>Innehåll</Card>);
    const card = cardOf(container);
    expect(card.tagName).toBe('DIV');
    expect(classSet(card)).toEqual(expected(DEFAULT, ['p-5']));
  });

  it('variant default ger sina klasser', () => {
    const { container } = render(
      <Card variant="default" padding="md">
        Innehåll
      </Card>,
    );
    expect(classSet(cardOf(container))).toEqual(expected(DEFAULT, ['p-5']));
  });

  it('variant elevated ger sina klasser', () => {
    const { container } = render(
      <Card variant="elevated" padding="md">
        Innehåll
      </Card>,
    );
    expect(classSet(cardOf(container))).toEqual(expected(ELEVATED, ['p-5']));
  });

  it('padding none ger inga paddingklasser', () => {
    const { container } = render(<Card padding="none">Innehåll</Card>);
    expect(classSet(cardOf(container))).toEqual(expected(DEFAULT));
  });

  it('padding md ger p-5', () => {
    const { container } = render(
      <Card variant="default" padding="md">
        Innehåll
      </Card>,
    );
    expect(classSet(cardOf(container))).toEqual(expected(DEFAULT, ['p-5']));
  });

  it('padding lg ger p-8', () => {
    const { container } = render(
      <Card variant="default" padding="lg">
        Innehåll
      </Card>,
    );
    expect(classSet(cardOf(container))).toEqual(expected(DEFAULT, ['p-8']));
  });

  it('as article ger article', () => {
    const { container } = render(<Card as="article">Innehåll</Card>);
    expect(cardOf(container).tagName).toBe('ARTICLE');
  });

  it('as li ger li', () => {
    const { container } = render(
      <ul>
        <Card as="li">Innehåll</Card>
      </ul>,
    );
    const list = cardOf(container);
    expect(list.tagName).toBe('UL');
    expect(list.firstElementChild?.tagName).toBe('LI');
  });

  it('className sist', () => {
    const { container } = render(<Card className="mt-4">Innehåll</Card>);
    const classes = (cardOf(container).getAttribute('class') ?? '').split(' ');
    expect(classes[classes.length - 1]).toBe('mt-4');
  });

  it('ref pekar på elementet', () => {
    const ref = createRef<HTMLElement>();
    const { container } = render(<Card ref={ref}>Innehåll</Card>);
    expect(ref.current).toBe(cardOf(container));
  });

  it('skickar vidare övriga attribut', () => {
    render(
      <Card aria-labelledby="rubrik">
        <h2 id="rubrik">Rubrik</h2>
      </Card>,
    );
    expect(screen.getByText('Rubrik').parentElement).toHaveAttribute(
      'aria-labelledby',
      'rubrik',
    );
  });
});
