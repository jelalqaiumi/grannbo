import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from './App';
import { stubMatchMedia } from './test/stubMatchMedia';

function renderAt(path: string) {
  window.history.pushState({}, '', path);
  return render(<App />);
}

// React.lazy sparar den laddade sidan i App-modulen. De två testen som kräver
// att 404-sidan inte har laddats än importerar därför en ny App-modul.
async function renderFreshAt(path: string) {
  vi.resetModules();
  const { App: FreshApp } = await import('./App');
  window.history.pushState({}, '', path);
  return render(<FreshApp />);
}

describe('App', () => {
  beforeEach(() => {
    stubMatchMedia(false);
    vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue(undefined);
  });

  afterEach(() => {
    window.history.pushState({}, '', '/');
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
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

  it('/demo ger Sidan finns inte', async () => {
    renderAt('/demo');
    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: 'Sidan finns inte',
      }),
    ).toBeInTheDocument();
  });

  it('404-sidan laddas lat', async () => {
    await renderFreshAt('/finns-inte');
    expect(screen.queryByRole('heading', { level: 1 })).toBeNull();
    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: 'Sidan finns inte',
      }),
    ).toBeInTheDocument();
  });

  it('ingen reservyta medan sidan laddas', async () => {
    const { container } = await renderFreshAt('/finns-inte');
    expect(container.innerHTML).toBe('');
    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: 'Sidan finns inte',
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
    renderAt('/finns-inte');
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
