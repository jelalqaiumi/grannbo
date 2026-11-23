import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { CloseIcon } from './CloseIcon';

function svgOf(container: HTMLElement): SVGSVGElement {
  const svg = container.querySelector('svg');
  if (svg === null) throw new Error('Ingen svg renderades.');
  return svg;
}

describe('CloseIcon', () => {
  it('aria-hidden och focusable är satta', () => {
    const { container } = render(<CloseIcon />);
    const svg = svgOf(container);
    expect(svg).toHaveAttribute('aria-hidden', 'true');
    expect(svg).toHaveAttribute('focusable', 'false');
  });

  it('ritar krysset', () => {
    const { container } = render(<CloseIcon />);
    expect(svgOf(container).querySelector('path')).toHaveAttribute(
      'd',
      'M6 6l12 12M18 6L6 18',
    );
  });
});
