import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { PlayIcon } from './PlayIcon';

function svgOf(container: HTMLElement): SVGSVGElement {
  const svg = container.querySelector('svg');
  if (svg === null) throw new Error('Ingen svg renderades.');
  return svg;
}

describe('PlayIcon', () => {
  it('aria-hidden och focusable är satta', () => {
    const { container } = render(<PlayIcon />);
    const svg = svgOf(container);
    expect(svg).toHaveAttribute('aria-hidden', 'true');
    expect(svg).toHaveAttribute('focusable', 'false');
  });

  it('ritar triangeln', () => {
    const { container } = render(<PlayIcon />);
    expect(svgOf(container).querySelector('path')).toHaveAttribute(
      'd',
      'M7 5l12 7-12 7z',
    );
  });
});
