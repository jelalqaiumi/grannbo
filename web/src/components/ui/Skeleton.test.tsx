import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Skeleton, type SkeletonShape } from './Skeleton';

const BASE = ['bg-primary-100', 'motion-safe:animate-pulse'];
const RECT = ['rounded-lg'];
const TEXT = ['h-4', 'w-full', 'rounded-sm'];
const CIRCLE = ['aspect-square', 'rounded-full'];

function skeletonOf(container: HTMLElement): Element {
  const skeleton = container.firstElementChild;
  if (skeleton === null) throw new Error('Ingen skeleton renderades.');
  return skeleton;
}

function classList(element: Element): string[] {
  return (element.getAttribute('class') ?? '').split(' ');
}

function expected(...groups: string[][]): string[] {
  return groups.flat().sort();
}

describe('Skeleton', () => {
  it('standardvärden ger form rect', () => {
    const { container } = render(<Skeleton />);
    expect(classList(skeletonOf(container)).sort()).toEqual(
      expected(BASE, RECT),
    );
  });

  it('form rect ger sina klasser', () => {
    const { container } = render(<Skeleton shape="rect" />);
    expect(classList(skeletonOf(container)).sort()).toEqual(
      expected(BASE, RECT),
    );
  });

  it('form text ger sina klasser', () => {
    const { container } = render(<Skeleton shape="text" />);
    expect(classList(skeletonOf(container)).sort()).toEqual(
      expected(BASE, TEXT),
    );
  });

  it('form circle ger sina klasser', () => {
    const { container } = render(<Skeleton shape="circle" />);
    expect(classList(skeletonOf(container)).sort()).toEqual(
      expected(BASE, CIRCLE),
    );
  });

  it('aria-hidden är alltid satt', () => {
    const shapes: SkeletonShape[] = ['rect', 'text', 'circle'];
    for (const shape of shapes) {
      const { container, unmount } = render(<Skeleton shape={shape} />);
      expect(skeletonOf(container)).toHaveAttribute('aria-hidden', 'true');
      unmount();
    }
  });

  it('motion-safe: animationen har prefixet och inget fristående animate-pulse', () => {
    const { container } = render(<Skeleton />);
    const classes = classList(skeletonOf(container));
    expect(classes).toContain('motion-safe:animate-pulse');
    expect(classes).not.toContain('animate-pulse');
  });

  it('className sist', () => {
    const { container } = render(<Skeleton className="h-24" />);
    const classes = classList(skeletonOf(container));
    expect(classes[classes.length - 1]).toBe('h-24');
  });
});
