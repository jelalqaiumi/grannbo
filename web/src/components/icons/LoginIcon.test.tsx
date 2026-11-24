import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { LoginIcon } from './LoginIcon';

function svgOf(container: HTMLElement): SVGSVGElement {
  const svg = container.querySelector('svg');
  if (svg === null) throw new Error('Ingen svg renderades.');
  return svg;
}

describe('LoginIcon', () => {
  it('aria-hidden och focusable är satta', () => {
    const { container } = render(<LoginIcon />);
    const svg = svgOf(container);
    expect(svg).toHaveAttribute('aria-hidden', 'true');
    expect(svg).toHaveAttribute('focusable', 'false');
  });

  it('ritar ikonen', () => {
    const { container } = render(<LoginIcon />);
    const svg = svgOf(container);
    expect(svg).toHaveAttribute('width', '28');
    expect(svg).toHaveAttribute('height', '28');
    expect(svg.querySelector('path')).toHaveAttribute(
      'd',
      'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 20a8 8 0 0 1 16 0',
    );
  });
});
