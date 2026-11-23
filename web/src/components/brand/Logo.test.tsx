import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import faviconSvg from '../../../public/favicon.svg?raw';
import { Logo, type LogoProps } from './Logo';

const VARIANTS: NonNullable<LogoProps['variant']>[] = ['full', 'mark'];
const TONES: NonNullable<LogoProps['tone']>[] = ['onLight', 'onDark'];
const COMBINATIONS = VARIANTS.flatMap((variant) =>
  TONES.map((tone) => ({ variant, tone })),
);
const GEOMETRY_ATTRIBUTES = ['x', 'y', 'width', 'height', 'rx', 'd'];
const FULL_VIEWBOX = '0 0 1632.6 324.7';

const favicon = new DOMParser().parseFromString(
  faviconSvg,
  'image/svg+xml',
).documentElement;

function markShapes(svg: Element): Element[] {
  return [...svg.children].filter(
    (child) => child.tagName !== 'title' && child.tagName !== 'text',
  );
}

function texts(svg: Element): Element[] {
  return [...svg.children].filter((child) => child.tagName === 'text');
}

describe('Logo', () => {
  it.each(COMBINATIONS)(
    'variant $variant, tone $tone has the accessible name Grannbo',
    ({ variant, tone }) => {
      render(<Logo variant={variant} tone={tone} />);
      expect(screen.getByRole('img', { name: 'Grannbo' })).toBeInTheDocument();
    },
  );

  it('has the accessible name Grannbo with the default props', () => {
    render(<Logo />);
    expect(screen.getByRole('img', { name: 'Grannbo' })).toBeInTheDocument();
  });

  it('gives two logos on the same page their own title ids', () => {
    render(
      <>
        <Logo />
        <Logo variant="mark" />
      </>,
    );
    const images = screen.getAllByRole('img', { name: 'Grannbo' });
    expect(images).toHaveLength(2);
    expect(images[0].getAttribute('aria-labelledby')).not.toBe(
      images[1].getAttribute('aria-labelledby'),
    );
  });

  it.each(TONES)(
    'variant mark, tone %s has the viewBox of favicon.svg',
    (tone) => {
      render(<Logo variant="mark" tone={tone} />);
      expect(screen.getByRole('img').getAttribute('viewBox')).toBe(
        favicon.getAttribute('viewBox'),
      );
    },
  );

  it.each(TONES)('variant full, tone %s has the full viewBox', (tone) => {
    render(<Logo variant="full" tone={tone} />);
    expect(screen.getByRole('img').getAttribute('viewBox')).toBe(FULL_VIEWBOX);
  });

  it.each(COMBINATIONS)(
    'variant $variant, tone $tone has the same mark shapes as favicon.svg',
    ({ variant, tone }) => {
      render(<Logo variant={variant} tone={tone} />);
      const logoShapes = markShapes(screen.getByRole('img'));
      const faviconShapes = markShapes(favicon);
      expect(logoShapes.map((shape) => shape.tagName)).toEqual(
        faviconShapes.map((shape) => shape.tagName),
      );
      logoShapes.forEach((shape, index) => {
        for (const attribute of GEOMETRY_ATTRIBUTES) {
          expect(
            shape.getAttribute(attribute),
            `${shape.tagName} ${index} ${attribute}`,
          ).toBe(faviconShapes[index].getAttribute(attribute));
        }
      });
    },
  );

  it.each(
    VARIANTS.flatMap((variant) => [
      {
        variant,
        tone: 'onLight' as const,
        base: 'fill-primary-900',
        other: 'fill-white',
      },
      {
        variant,
        tone: 'onDark' as const,
        base: 'fill-white',
        other: 'fill-primary-900',
      },
    ]),
  )(
    'variant $variant, tone $tone colours the rings and squares with $base',
    ({ variant, tone, base, other }) => {
      render(<Logo variant={variant} tone={tone} />);
      const svg = screen.getByRole('img');
      const classes = markShapes(svg).map((shape) =>
        shape.getAttribute('class'),
      );
      expect(classes).toEqual([
        base,
        base,
        base,
        base,
        base,
        base,
        base,
        'fill-accent-500',
        base,
        base,
        base,
        base,
        base,
        'fill-neutral-300',
      ]);
      const allClasses = [...svg.querySelectorAll('[class]')].map((element) =>
        element.getAttribute('class'),
      );
      expect(allClasses.join(' ')).not.toContain(other);
    },
  );

  it.each(VARIANTS)('variant %s puts className on the svg', (variant) => {
    render(<Logo variant={variant} className="test-class" />);
    expect(screen.getByRole('img').getAttribute('class')).toBe(
      'h-12 w-auto test-class',
    );
  });

  it.each(VARIANTS)(
    'variant %s has exactly the class h-12 w-auto without className',
    (variant) => {
      render(<Logo variant={variant} />);
      expect(screen.getByRole('img').getAttribute('class')).toBe('h-12 w-auto');
    },
  );

  it('uses tone onLight by default', () => {
    render(<Logo />);
    const svg = screen.getByRole('img');
    const classes = markShapes(svg).map((shape) => shape.getAttribute('class'));
    expect(classes).toContain('fill-primary-900');
    expect(classes).not.toContain('fill-white');
    expect(texts(svg)[0].getAttribute('class')).toBe(
      'font-body fill-primary-900',
    );
  });

  it('favicon.svg has the title Grannbo', () => {
    expect(favicon.querySelector('title')?.textContent).toBe('Grannbo');
  });
});

describe('Logo wordmark', () => {
  it.each([
    { props: {}, label: 'default' },
    { props: { variant: 'full' as const }, label: 'full' },
  ])('variant $label has exactly one text element', ({ props }) => {
    render(<Logo {...props} />);
    expect(texts(screen.getByRole('img'))).toHaveLength(1);
  });

  it.each([
    { tone: 'onLight' as const, fill: 'fill-primary-900' },
    { tone: 'onDark' as const, fill: 'fill-white' },
  ])(
    'tone $tone gives the wordmark the classes font-body and $fill',
    ({ tone, fill }) => {
      render(<Logo tone={tone} />);
      const [text] = texts(screen.getByRole('img'));
      expect(text.textContent).toBe('Grannbo');
      expect(text.getAttribute('aria-hidden')).toBe('true');
      expect(text.getAttribute('class')).toBe(`font-body ${fill}`);
    },
  );

  it('has the measured position, size, weight and letter spacing', () => {
    render(<Logo />);
    const [text] = texts(screen.getByRole('img'));
    expect(text.getAttribute('x')).toBe('435.9');
    expect(text.getAttribute('y')).toBe('307');
    expect(text.getAttribute('font-size')).toBe('290.6');
    expect(text.getAttribute('font-weight')).toBe('669');
    expect(text.getAttribute('letter-spacing')).toBe('-1.96');
  });

  it.each(TONES)('variant mark, tone %s has no text element', (tone) => {
    render(<Logo variant="mark" tone={tone} />);
    expect(texts(screen.getByRole('img'))).toHaveLength(0);
  });
});
