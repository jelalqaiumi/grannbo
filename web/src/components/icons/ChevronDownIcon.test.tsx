import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ChevronDownIcon } from './ChevronDownIcon';

function svgOf(container: HTMLElement): SVGSVGElement {
  const svg = container.querySelector('svg');
  if (svg === null) throw new Error('Ingen svg renderades.');
  return svg;
}

describe('ChevronDownIcon', () => {
  it('aria-hidden och focusable är satta', () => {
    const { container } = render(<ChevronDownIcon />);
    const svg = svgOf(container);
    expect(svg).toHaveAttribute('aria-hidden', 'true');
    expect(svg).toHaveAttribute('focusable', 'false');
  });

  it('ritar pilen', () => {
    const { container } = render(<ChevronDownIcon />);
    expect(svgOf(container).querySelector('path')).toHaveAttribute(
      'd',
      'M6 9l6 6 6-6',
    );
  });

  it('className hamnar på svg', () => {
    const { container } = render(<ChevronDownIcon className="shrink-0" />);
    expect(svgOf(container)).toHaveAttribute('class', 'shrink-0');
  });

  it('utan className saknas class', () => {
    const { container } = render(<ChevronDownIcon />);
    expect(svgOf(container)).not.toHaveAttribute('class');
  });
});
