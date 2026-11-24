import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { PauseIcon } from './PauseIcon';

function svgOf(container: HTMLElement): SVGSVGElement {
  const svg = container.querySelector('svg');
  if (svg === null) throw new Error('Ingen svg renderades.');
  return svg;
}

describe('PauseIcon', () => {
  it('aria-hidden och focusable är satta', () => {
    const { container } = render(<PauseIcon />);
    const svg = svgOf(container);
    expect(svg).toHaveAttribute('aria-hidden', 'true');
    expect(svg).toHaveAttribute('focusable', 'false');
  });

  it('ritar pausen', () => {
    const { container } = render(<PauseIcon />);
    expect(svgOf(container).querySelector('path')).toHaveAttribute(
      'd',
      'M8 5v14M16 5v14',
    );
  });
});
