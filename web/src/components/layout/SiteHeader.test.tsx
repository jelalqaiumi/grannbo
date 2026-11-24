import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import { SiteHeader, type SiteHeaderTone } from './SiteHeader';

const HEADER_BASE = ['flex', 'items-center', 'px-4', 'py-4', 'md:px-8'];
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
  'rounded-sm',
  'focus-visible:outline-2',
  'focus-visible:outline-offset-4',
];
const LOGO_NAME = 'Grannbo, till startsidan';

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
  });
});
