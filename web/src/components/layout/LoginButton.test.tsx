import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
import { describe, expect, it } from 'vitest';
import { LoginButton } from './LoginButton';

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
const SECONDARY_MD = [
  ...BUTTON_BASE,
  'border-2',
  'border-primary-900',
  'bg-transparent',
  'text-primary-900',
  'outline-primary-900',
  'not-disabled:hover:bg-primary-100',
  'h-11',
  'px-5',
  'text-base',
];
const LOGIN_INACTIVE = [
  'whitespace-nowrap',
  'aria-disabled:pointer-events-none',
  'aria-disabled:opacity-60',
];

function classSet(element: Element): string[] {
  return (element.getAttribute('class') ?? '').split(' ').sort();
}

function sorted(list: string[]): string[] {
  return [...list].sort();
}

function loginButton(): HTMLElement {
  return screen.getByRole('button', { name: 'Logga in' });
}

describe('LoginButton', () => {
  it('knappen heter Logga in och är aria-disabled', () => {
    render(<LoginButton variant="accent" size="lg" info="visible" />);
    expect(loginButton()).toHaveAttribute('aria-disabled', 'true');
  });

  it('Logga in kan få fokus', async () => {
    const user = userEvent.setup();
    render(<LoginButton variant="accent" size="lg" info="visible" />);
    expect(loginButton()).not.toHaveAttribute('disabled');
    await user.tab();
    expect(document.activeElement).toBe(loginButton());
  });

  it('klick gör ingenting', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/start']}>
        <Routes>
          <Route
            path="/start"
            element={<LoginButton variant="accent" size="lg" info="visible" />}
          />
          <Route path="*" element={<p>Annan sida</p>} />
        </Routes>
      </MemoryRouter>,
    );
    await user.click(loginButton());
    expect(loginButton()).toBeInTheDocument();
    expect(screen.queryByText('Annan sida')).toBeNull();
  });

  it('Logga in beskrivs av förklaringen', () => {
    render(<LoginButton variant="accent" size="lg" info="visible" />);
    expect(loginButton()).toHaveAccessibleDescription(
      'Inloggningen öppnar snart.',
    );
  });

  it('förklaringen syns med info visible', () => {
    render(<LoginButton variant="accent" size="lg" info="visible" />);
    expect(classSet(screen.getByText('Inloggningen öppnar snart.'))).toEqual([
      'text-sm',
      'text-white',
    ]);
  });

  it('förklaringen är dold med info hidden', () => {
    render(<LoginButton variant="accent" size="lg" info="hidden" />);
    expect(classSet(screen.getByText('Inloggningen öppnar snart.'))).toEqual([
      'sr-only',
    ]);
  });

  it('Logga in har sina klasser', () => {
    render(<LoginButton variant="secondary" size="md" info="visible" />);
    expect(classSet(loginButton())).toEqual(
      sorted([...SECONDARY_MD, ...LOGIN_INACTIVE]),
    );
  });

  it('omslaget har sina klasser', () => {
    render(<LoginButton variant="accent" size="lg" info="visible" />);
    const wrapper = loginButton().parentElement;
    if (wrapper === null) throw new Error('Knappen saknar omslag.');
    expect(classSet(wrapper)).toEqual([
      'flex',
      'flex-col',
      'gap-2',
      'items-start',
      'shrink-0',
    ]);
  });

  it('två knappar får olika id', () => {
    render(
      <>
        <LoginButton variant="accent" size="lg" info="visible" />
        <LoginButton variant="secondary" size="sm" info="hidden" />
      </>,
    );
    const [first, second] = screen.getAllByRole('button', {
      name: 'Logga in',
    });
    const firstId = first.getAttribute('aria-describedby');
    const secondId = second.getAttribute('aria-describedby');
    expect(firstId).not.toBe(secondId);
    expect(first).toHaveAccessibleDescription('Inloggningen öppnar snart.');
    expect(second).toHaveAccessibleDescription('Inloggningen öppnar snart.');
  });
});
