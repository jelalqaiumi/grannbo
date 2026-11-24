import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ChoosePremiseIcon } from './ChoosePremiseIcon';

function svgOf(container: HTMLElement): SVGSVGElement {
  const svg = container.querySelector('svg');
  if (svg === null) throw new Error('Ingen svg renderades.');
  return svg;
}

describe('ChoosePremiseIcon', () => {
  it('aria-hidden och focusable är satta', () => {
    const { container } = render(<ChoosePremiseIcon />);
    const svg = svgOf(container);
    expect(svg).toHaveAttribute('aria-hidden', 'true');
    expect(svg).toHaveAttribute('focusable', 'false');
  });

  it('ritar ikonen', () => {
    const { container } = render(<ChoosePremiseIcon />);
    const svg = svgOf(container);
    expect(svg).toHaveAttribute('width', '28');
    expect(svg).toHaveAttribute('height', '28');
    expect(svg.querySelector('path')).toHaveAttribute(
      'd',
      'M6 21V4h12v17M3 21h18M14 12h.01',
    );
  });
});
