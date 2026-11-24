import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import { SiteHeader, type SiteHeaderTone } from './SiteHeader';

const HEADER_BASE = [
  'flex',
  'items-center',
  'justify-between',
  'gap-4',
  'px-4',
  'py-4',
  'md:px-8',
];
const SKIP_LINK = [
  'sr-only',
  'focus:not-sr-only',
  'focus:absolute',
  'focus:top-4',
  'focus:left-4',
  'focus:z-20',
  'focus:rounded-md',
  'focus:bg-white',
  'focus:px-4',
  'focus:py-2',
  'focus:text-primary-900',
  'focus:outline-2',
  'focus:outline-offset-2',
  'focus:outline-primary-900',
];
const LOGO_LINK_BASE = [
  'inline-block',
  'shrink-0',
  'rounded-sm',
  'focus-visible:outline-2',
  'focus-visible:outline-offset-4',
];
const LOGO_NAME = 'Grannbo, till startsidan';
const BUTTON_BASE = [
  'inline-flex',
  'items-center',
  'justify-center',
  'gap-2',
  'rounded-md',
  'font-medium',
  'focus-visible:outline-2',
  'focus-visible:outline-offset-2',
  'disabled:cursor-not-allowed',
  'disabled:opacity-60',
];
const SM = ['h-9', 'px-3', 'text-sm'];
const LOGIN_INACTIVE = [
  'whitespace-nowrap',
  'aria-disabled:pointer-events-none',
  'aria-disabled:opacity-60',
];
const SECONDARY = [
  'border-2',
  'border-primary-900',
  'bg-transparent',
  'text-primary-900',
  'outline-primary-900',
  'not-disabled:hover:bg-primary-100',
];
const INVERSE = [
  'border-2',
  'border-white',
  'bg-transparent',
  'text-white',
  'outline-white',
  'not-disabled:hover:bg-white',
  'not-disabled:hover:text-primary-900',
];

function renderHeader(tone: SiteHeaderTone) {
  return render(
    <MemoryRouter initialEntries={['/demo']}>
      <SiteHeader tone={tone} />
    </MemoryRouter>,
  );
}

function classSet(element: Element): string[] {
  return (element.getAttribute('class') ?? '').split(' ').sort();
}

function sorted(classes: string[]): string[] {
  return [...classes].sort();
}

describe('SiteHeader', () => {
  it('hoppa-länken är första länken och pekar på #innehall', () => {
    renderHeader('onLight');
    const first = screen.getAllByRole('link')[0];
    expect(first).toHaveAccessibleName('Hoppa till innehållet');
    expect(first.getAttribute('href')).toBe('#innehall');
  });

  it('hoppa-länken har sina klasser', () => {
    renderHeader('onLight');
    const skip = screen.getByRole('link', { name: 'Hoppa till innehållet' });
    expect(classSet(skip)).toEqual(sorted(SKIP_LINK));
  });

  it('logotypen är en länk till startsidan', () => {
    renderHeader('onLight');
    const logo = screen.getByRole('link', { name: LOGO_NAME });
    expect(logo.getAttribute('href')).toBe('/');
    expect(logo.querySelector('svg')).not.toBeNull();
  });

  it('logotypen får samma tone', () => {
    const { unmount } = renderHeader('onDark');
    const dark = screen.getByRole('link', { name: LOGO_NAME });
    expect(dark.querySelectorAll('svg .fill-white').length).toBeGreaterThan(0);
    unmount();

    renderHeader('onLight');
    const light = screen.getByRole('link', { name: LOGO_NAME });
    expect(light.querySelector('svg')).not.toBeNull();
    expect(light.querySelectorAll('svg .fill-white')).toHaveLength(0);
  });

  it('tone onLight ger sina klasser', () => {
    renderHeader('onLight');
    expect(classSet(screen.getByRole('banner'))).toEqual(
      sorted([...HEADER_BASE, 'relative', 'bg-neutral-50']),
    );
    expect(classSet(screen.getByRole('link', { name: LOGO_NAME }))).toEqual(
      sorted([...LOGO_LINK_BASE, 'outline-primary-900']),
    );
  });

  it('tone onDark ger sina klasser', () => {
    renderHeader('onDark');
    expect(classSet(screen.getByRole('banner'))).toEqual(
      sorted([...HEADER_BASE, 'absolute', 'inset-x-0', 'top-0', 'z-10']),
    );
    expect(classSet(screen.getByRole('link', { name: LOGO_NAME }))).toEqual(
      sorted([...LOGO_LINK_BASE, 'outline-white']),
    );
  });

  it('Tab når hoppa-länken först och sedan logotypen', async () => {
    const user = userEvent.setup();
    renderHeader('onLight');
    await user.tab();
    expect(document.activeElement).toBe(
      screen.getByRole('link', { name: 'Hoppa till innehållet' }),
    );
    await user.tab();
    expect(document.activeElement).toBe(
      screen.getByRole('link', { name: LOGO_NAME }),
    );
    await user.tab();
    expect(document.activeElement).toBe(
      screen.getByRole('button', { name: 'Logga in' }),
    );
  });

  it('sidhuvudet har Logga in till höger om logotypen', () => {
    renderHeader('onLight');
    const logo = screen.getByRole('link', { name: LOGO_NAME });
    const login = screen.getByRole('button', { name: 'Logga in' });
    expect(
      logo.compareDocumentPosition(login) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(screen.getByRole('banner')).toHaveClass('justify-between');
  });

  it('Logga in i sidhuvudet följer tonen', () => {
    const { unmount } = renderHeader('onLight');
    expect(classSet(screen.getByRole('button', { name: 'Logga in' }))).toEqual(
      sorted([...BUTTON_BASE, ...SECONDARY, ...SM, ...LOGIN_INACTIVE]),
    );
    unmount();
    renderHeader('onDark');
    expect(classSet(screen.getByRole('button', { name: 'Logga in' }))).toEqual(
      sorted([...BUTTON_BASE, ...INVERSE, ...SM, ...LOGIN_INACTIVE]),
    );
  });

  it('förklaringen i sidhuvudet är dold', () => {
    renderHeader('onDark');
    expect(classSet(screen.getByText('Inloggningen öppnar snart.'))).toEqual([
      'sr-only',
    ]);
  });

  it('logotypen är mindre under sm', () => {
    renderHeader('onLight');
    const svg = screen
      .getByRole('link', { name: LOGO_NAME })
      .querySelector('svg');
    if (svg === null) throw new Error('Logotypen saknar svg.');
    expect(classSet(svg)).toEqual(['h-12', 'max-sm:h-8', 'w-auto']);
  });

  it('headern har ingen nav', () => {
    renderHeader('onLight');
    expect(screen.queryByRole('navigation')).toBeNull();
  });
});
