import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { BookIcon } from './BookIcon';

function svgOf(container: HTMLElement): SVGSVGElement {
  const svg = container.querySelector('svg');
  if (svg === null) throw new Error('Ingen svg renderades.');
  return svg;
}

describe('BookIcon', () => {
  it('aria-hidden och focusable är satta', () => {
    const { container } = render(<BookIcon />);
    const svg = svgOf(container);
    expect(svg).toHaveAttribute('aria-hidden', 'true');
    expect(svg).toHaveAttribute('focusable', 'false');
  });

  it('ritar ikonen', () => {
    const { container } = render(<BookIcon />);
    const svg = svgOf(container);
    expect(svg).toHaveAttribute('width', '28');
    expect(svg).toHaveAttribute('height', '28');
    expect(svg.querySelector('path')).toHaveAttribute(
      'd',
      'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4M9 15l2 2 4-4',
    );
  });
});
