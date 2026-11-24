import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from './App';
import { stubMatchMedia } from './test/stubMatchMedia';

function renderAt(path: string) {
  window.history.pushState({}, '', path);
  return render(<App />);
}

describe('App', () => {
  beforeEach(() => {
    stubMatchMedia(false);
  });

  afterEach(() => {
    window.history.pushState({}, '', '/');
    vi.unstubAllGlobals();
  });

  it('/ renderar startsidan', async () => {
    renderAt('/');
    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: 'Boka föreningens lokaler utan krångel',
      }),
    ).toBeInTheDocument();
  });

  it('/demo renderar demosidan', async () => {
    renderAt('/demo');
    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: 'Demon är inte öppen än',
      }),
    ).toBeInTheDocument();
  });

  it('okänd sökväg renderar Sidan finns inte', async () => {
    renderAt('/finns-inte');
    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: 'Sidan finns inte',
      }),
    ).toBeInTheDocument();
  });

  it('/integritet renderar Sidan finns inte före 1.19', async () => {
    renderAt('/integritet');
    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: 'Sidan finns inte',
      }),
    ).toBeInTheDocument();
  });

  it('Till startsidan leder till startsidan', async () => {
    const user = userEvent.setup();
    renderAt('/demo');
    await user.click(
      await screen.findByRole('link', { name: 'Till startsidan' }),
    );
    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: 'Boka föreningens lokaler utan krångel',
      }),
    ).toBeInTheDocument();
  });
});
