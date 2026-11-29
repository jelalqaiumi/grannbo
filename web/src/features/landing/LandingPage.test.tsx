import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
  type Mock,
} from 'vitest';
import { restoreConnection, stubMatchMedia } from '../../test/stubMatchMedia';
import { LandingPage } from './LandingPage';

function renderPage() {
  return render(
    <MemoryRouter initialEntries={['/']}>
      <LandingPage />
    </MemoryRouter>,
  );
}

// React.lazy sparar den laddade sektionen i LandingPage-modulen. Testen som kräver
// att Så fungerar det inte har laddats än importerar därför en ny LandingPage-modul.
async function renderFreshPage() {
  vi.resetModules();
  const { LandingPage: FreshLandingPage } = await import('./LandingPage');
  return render(
    <MemoryRouter initialEntries={['/']}>
      <FreshLandingPage />
    </MemoryRouter>,
  );
}

describe('LandingPage', () => {
  // scrollIntoView saknas i jsdom och sätts här (7.2, "Testerna i 1.13", D99).
  let savedScrollIntoView: PropertyDescriptor | undefined;
  let scrollIntoView: Mock;

  beforeEach(() => {
    stubMatchMedia(false);
    vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue(undefined);
    savedScrollIntoView = Object.getOwnPropertyDescriptor(
      Element.prototype,
      'scrollIntoView',
    );
    scrollIntoView = vi.fn();
    Object.defineProperty(Element.prototype, 'scrollIntoView', {
      value: scrollIntoView,
      configurable: true,
      writable: true,
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    restoreConnection();
    vi.restoreAllMocks();
    if (savedScrollIntoView) {
      Object.defineProperty(
        Element.prototype,
        'scrollIntoView',
        savedScrollIntoView,
      );
    } else {
      Reflect.deleteProperty(Element.prototype, 'scrollIntoView');
    }
    window.history.pushState({}, '', '/');
  });

  it('visar heron och exakt en h1', () => {
    renderPage();
    expect(
      screen.getByRole('heading', {
        level: 1,
        name: 'Boka föreningens lokaler utan krångel',
      }),
    ).toBeInTheDocument();
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
  });

  it('main har id innehall', () => {
    renderPage();
    expect(screen.getByRole('main').id).toBe('innehall');
  });

  it('heron ligger i main', () => {
    renderPage();
    expect(
      within(screen.getByRole('main')).getByRole('region', {
        name: 'Boka föreningens lokaler utan krångel',
      }),
    ).toBeInTheDocument();
  });

  it('sätter sidans titel', () => {
    document.title = 'Före';
    renderPage();
    expect(document.title).toBe(
      'Grannbo: boka tvättstuga, bastu och festlokal',
    );
  });

  it('Tab går i specens ordning genom sidhuvudet och heron', async () => {
    const user = userEvent.setup();
    renderPage();
    const order = [
      () => screen.getByRole('link', { name: 'Hoppa till innehållet' }),
      () => screen.getByRole('link', { name: 'Grannbo, till startsidan' }),
      () =>
        within(screen.getByRole('banner')).getByRole('button', {
          name: 'Logga in',
        }),
      () => screen.getByRole('button', { name: /bakgrundsvideon$/ }),
      () =>
        within(screen.getByRole('main')).getByRole('button', {
          name: 'Logga in',
        }),
      () => screen.getByRole('link', { name: 'Se hur det fungerar' }),
    ];
    for (const expected of order) {
      await user.tab();
      expect(document.activeElement).toBe(expected());
    }
  });

  it('headern har tone onDark', () => {
    renderPage();
    const header = screen.getByRole('banner');
    expect(header).toHaveClass('absolute');
    expect(header).not.toHaveClass('bg-neutral-50');
  });

  it('Så fungerar det laddas via LazySection', async () => {
    await renderFreshPage();
    expect(
      screen.queryByRole('heading', { level: 2, name: 'Så fungerar det' }),
    ).toBeNull();
    expect(
      await screen.findByRole('heading', { level: 2, name: 'Så fungerar det' }),
    ).toBeInTheDocument();
  });

  it('reservytan för Så fungerar det har min-h-[40rem]', async () => {
    await renderFreshPage();
    const skeleton =
      document.getElementById('sa-fungerar-det')?.firstElementChild;
    expect(skeleton).toHaveClass('min-h-[40rem]');
    expect(
      await screen.findByRole('heading', { level: 2, name: 'Så fungerar det' }),
    ).toBeInTheDocument();
  });

  it('Lokalerna laddas via LazySection', async () => {
    await renderFreshPage();
    expect(
      screen.queryByRole('heading', { level: 2, name: 'Lokalerna' }),
    ).toBeNull();
    expect(
      await screen.findByRole('heading', { level: 2, name: 'Lokalerna' }),
    ).toBeInTheDocument();
  });

  it('reservytan för Lokalerna har min-h-[60rem]', async () => {
    await renderFreshPage();
    const skeleton = document.getElementById('lokalerna')?.firstElementChild;
    expect(skeleton).toHaveClass('min-h-[60rem]');
    expect(
      await screen.findByRole('heading', { level: 2, name: 'Lokalerna' }),
    ).toBeInTheDocument();
  });

  it('Lokalerna ligger efter Så fungerar det i main', async () => {
    renderPage();
    const main = screen.getByRole('main');
    const howItWorks = await within(main).findByRole('region', {
      name: 'Så fungerar det',
    });
    const premises = await within(main).findByRole('region', {
      name: 'Lokalerna',
    });
    expect(
      howItWorks.compareDocumentPosition(premises) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });

  it('För styrelsen laddas via LazySection', async () => {
    await renderFreshPage();
    expect(
      screen.queryByRole('heading', { level: 2, name: 'För styrelsen' }),
    ).toBeNull();
    expect(
      await screen.findByRole('heading', { level: 2, name: 'För styrelsen' }),
    ).toBeInTheDocument();
  });

  it('reservytan för För styrelsen har min-h-[50rem]', async () => {
    await renderFreshPage();
    const skeleton =
      document.getElementById('for-styrelsen')?.firstElementChild;
    expect(skeleton).toHaveClass('min-h-[50rem]');
    expect(
      await screen.findByRole('heading', { level: 2, name: 'För styrelsen' }),
    ).toBeInTheDocument();
  });

  it('För styrelsen ligger efter Lokalerna i main', async () => {
    renderPage();
    const main = screen.getByRole('main');
    const premises = await within(main).findByRole('region', {
      name: 'Lokalerna',
    });
    const forBoard = await within(main).findByRole('region', {
      name: 'För styrelsen',
    });
    expect(
      premises.compareDocumentPosition(forBoard) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });

  it('Mobilappen laddas via LazySection', async () => {
    await renderFreshPage();
    expect(
      screen.queryByRole('heading', { level: 2, name: 'Mobilappen' }),
    ).toBeNull();
    expect(
      await screen.findByRole('heading', { level: 2, name: 'Mobilappen' }),
    ).toBeInTheDocument();
  });

  it('reservytan för Mobilappen har min-h-[45rem]', async () => {
    await renderFreshPage();
    const skeleton = document.getElementById('mobilappen')?.firstElementChild;
    expect(skeleton).toHaveClass('min-h-[45rem]');
    expect(
      await screen.findByRole('heading', { level: 2, name: 'Mobilappen' }),
    ).toBeInTheDocument();
  });

  it('Mobilappen ligger efter För styrelsen i main', async () => {
    renderPage();
    const main = screen.getByRole('main');
    const forBoard = await within(main).findByRole('region', {
      name: 'För styrelsen',
    });
    const mobileApp = await within(main).findByRole('region', {
      name: 'Mobilappen',
    });
    expect(
      forBoard.compareDocumentPosition(mobileApp) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });

  it('Prisplan laddas via LazySection', async () => {
    await renderFreshPage();
    expect(
      screen.queryByRole('heading', { level: 2, name: 'Prisplan' }),
    ).toBeNull();
    expect(
      await screen.findByRole('heading', { level: 2, name: 'Prisplan' }),
    ).toBeInTheDocument();
  });

  it('reservytan för Prisplan har min-h-[35rem]', async () => {
    await renderFreshPage();
    const skeleton = document.getElementById('prisplan')?.firstElementChild;
    expect(skeleton).toHaveClass('min-h-[35rem]');
    expect(
      await screen.findByRole('heading', { level: 2, name: 'Prisplan' }),
    ).toBeInTheDocument();
  });

  it('Prisplan ligger efter Mobilappen i main', async () => {
    renderPage();
    const main = screen.getByRole('main');
    const mobileApp = await within(main).findByRole('region', {
      name: 'Mobilappen',
    });
    const pricing = await within(main).findByRole('region', {
      name: 'Prisplan',
    });
    expect(
      mobileApp.compareDocumentPosition(pricing) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });

  it('Vanliga frågor laddas via LazySection', async () => {
    await renderFreshPage();
    expect(
      screen.queryByRole('heading', { level: 2, name: 'Vanliga frågor' }),
    ).toBeNull();
    expect(
      await screen.findByRole('heading', { level: 2, name: 'Vanliga frågor' }),
    ).toBeInTheDocument();
  });

  it('reservytan för Vanliga frågor har min-h-[55rem]', async () => {
    await renderFreshPage();
    const skeleton =
      document.getElementById('vanliga-fragor')?.firstElementChild;
    expect(skeleton).toHaveClass('min-h-[55rem]');
    expect(
      await screen.findByRole('heading', { level: 2, name: 'Vanliga frågor' }),
    ).toBeInTheDocument();
  });

  it('Vanliga frågor ligger efter Prisplan i main', async () => {
    renderPage();
    const main = screen.getByRole('main');
    const pricing = await within(main).findByRole('region', {
      name: 'Prisplan',
    });
    const faq = await within(main).findByRole('region', {
      name: 'Vanliga frågor',
    });
    expect(
      pricing.compareDocumentPosition(faq) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });

  it('Se hur det fungerar pekar på ett element som finns', () => {
    renderPage();
    expect(document.getElementById('sa-fungerar-det')).not.toBeNull();
    expect(
      screen.getByRole('link', { name: 'Se hur det fungerar' }),
    ).toHaveAttribute('href', '#sa-fungerar-det');
  });

  it('sektionen ligger efter heron i main', async () => {
    renderPage();
    const main = screen.getByRole('main');
    const hero = within(main).getByRole('region', {
      name: 'Boka föreningens lokaler utan krångel',
    });
    const section = await within(main).findByRole('region', {
      name: 'Så fungerar det',
    });
    expect(
      hero.compareDocumentPosition(section) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });

  // Rullningen till ankaret (7.3, "Rullningen till ankaret från 1.14", D102).
  // "Efter laddningen": h2 Så fungerar det, h2 Lokalerna, h2 För styrelsen,
  // h2 Mobilappen, h2 Prisplan och h2 Vanliga frågor har hittats (från 1.15,
  // D107; Mobilappen från 1.16, D108; Prisplan från 1.17, D110; Vanliga
  // frågor från 1.18, D114).
  async function afterLoading() {
    await screen.findByRole('heading', { level: 2, name: 'Så fungerar det' });
    await screen.findByRole('heading', { level: 2, name: 'Lokalerna' });
    await screen.findByRole('heading', { level: 2, name: 'För styrelsen' });
    await screen.findByRole('heading', { level: 2, name: 'Mobilappen' });
    await screen.findByRole('heading', { level: 2, name: 'Prisplan' });
    await screen.findByRole('heading', { level: 2, name: 'Vanliga frågor' });
  }

  const pause = () => new Promise((r) => setTimeout(r, 50));

  it('rullar till ankaret när sidan öppnas med det', async () => {
    window.history.pushState({}, '', '/#sa-fungerar-det');
    renderPage();
    await waitFor(() => expect(scrollIntoView).toHaveBeenCalledTimes(1));
    expect(scrollIntoView).toHaveBeenCalledWith();
    expect(scrollIntoView.mock.contexts[0]).toBe(
      document.getElementById('sa-fungerar-det'),
    );
  });

  it('rullar först när de lata sektionerna har laddat', async () => {
    window.history.pushState({}, '', '/#lokalerna');
    let release!: () => void;
    const gate = new Promise<void>((r) => {
      release = r;
    });
    vi.resetModules();
    vi.doMock('./sections/HowItWorks', async () => {
      await gate;
      return vi.importActual<typeof import('./sections/HowItWorks')>(
        './sections/HowItWorks',
      );
    });
    try {
      const { LandingPage: Fresh } = await import('./LandingPage');
      const busyAtCall: boolean[] = [];
      scrollIntoView.mockImplementation(() => {
        busyAtCall.push(document.querySelector('[aria-busy="true"]') !== null);
      });
      render(
        <MemoryRouter initialEntries={['/']}>
          <Fresh />
        </MemoryRouter>,
      );
      await screen.findByRole('heading', { level: 2, name: 'Lokalerna' });
      await pause();
      expect(
        screen.queryByRole('heading', { level: 2, name: 'Så fungerar det' }),
      ).toBeNull();
      expect(scrollIntoView).not.toHaveBeenCalled();
      release();
      await screen.findByRole('heading', {
        level: 2,
        name: 'Så fungerar det',
      });
      await waitFor(() => expect(scrollIntoView).toHaveBeenCalledTimes(1));
      expect(scrollIntoView.mock.contexts[0]).toBe(
        document.getElementById('lokalerna'),
      );
      expect(busyAtCall).toEqual([false]);
    } finally {
      vi.doUnmock('./sections/HowItWorks');
    }
  });

  it('rullar inte utan ankare', async () => {
    window.history.pushState({}, '', '/');
    renderPage();
    await afterLoading();
    expect(scrollIntoView).not.toHaveBeenCalled();
  });

  it('ett ankare som inte finns ger ingen rullning och inget fel', async () => {
    const addEventListener = vi.spyOn(window, 'addEventListener');
    window.history.pushState({}, '', '/#finns-inte');
    renderPage();
    await afterLoading();
    expect(scrollIntoView).not.toHaveBeenCalled();
    expect(screen.getByRole('main')).toBeInTheDocument();
    expect(addEventListener.mock.calls.some(([type]) => type === 'wheel')).toBe(
      false,
    );
  });

  it('rullar en gång och inte vid klick på Se hur det fungerar', async () => {
    const user = userEvent.setup();
    window.history.pushState({}, '', '/#sa-fungerar-det');
    const { rerender } = renderPage();
    await waitFor(() => expect(scrollIntoView).toHaveBeenCalledTimes(1));
    rerender(
      <MemoryRouter initialEntries={['/']}>
        <LandingPage />
      </MemoryRouter>,
    );
    await user.click(screen.getByRole('link', { name: 'Se hur det fungerar' }));
    expect(scrollIntoView).toHaveBeenCalledTimes(1);
  });

  it.each(['wheel', 'touchstart', 'keydown', 'pointerdown'])(
    'rullar inte om användaren har börjat rulla med %s',
    async (type) => {
      window.history.pushState({}, '', '/#lokalerna');
      await renderFreshPage();
      window.dispatchEvent(new Event(type));
      await afterLoading();
      await pause();
      expect(scrollIntoView).not.toHaveBeenCalled();
    },
  );

  it('en ny rendering startar inte om en avbruten rullning', async () => {
    window.history.pushState({}, '', '/#lokalerna');
    vi.resetModules();
    const { LandingPage: FreshLandingPage } = await import('./LandingPage');
    const { rerender } = render(
      <MemoryRouter initialEntries={['/']}>
        <FreshLandingPage />
      </MemoryRouter>,
    );
    window.dispatchEvent(new Event('wheel'));
    rerender(
      <MemoryRouter initialEntries={['/']}>
        <FreshLandingPage />
      </MemoryRouter>,
    );
    await afterLoading();
    await pause();
    expect(scrollIntoView).not.toHaveBeenCalled();
  });

  it('slutar lyssna när den har rullat', async () => {
    const removeEventListener = vi.spyOn(window, 'removeEventListener');
    const disconnect = vi.spyOn(MutationObserver.prototype, 'disconnect');
    window.history.pushState({}, '', '/#sa-fungerar-det');
    renderPage();
    await waitFor(() => expect(scrollIntoView).toHaveBeenCalledTimes(1));
    for (const type of ['wheel', 'touchstart', 'keydown', 'pointerdown']) {
      expect(removeEventListener).toHaveBeenCalledWith(
        type,
        expect.any(Function),
      );
    }
    expect(disconnect).toHaveBeenCalled();
  });

  it('lyssnar passivt på användarens rullning', () => {
    const addEventListener = vi.spyOn(window, 'addEventListener');
    window.history.pushState({}, '', '/#sa-fungerar-det');
    renderPage();
    for (const type of ['wheel', 'touchstart', 'keydown', 'pointerdown']) {
      expect(addEventListener).toHaveBeenCalledWith(
        type,
        expect.any(Function),
        { passive: true },
      );
    }
  });

  it('städar när sidan avmonteras före laddningen', async () => {
    const removeEventListener = vi.spyOn(window, 'removeEventListener');
    const disconnect = vi.spyOn(MutationObserver.prototype, 'disconnect');
    window.history.pushState({}, '', '/#lokalerna');
    const { unmount } = await renderFreshPage();
    unmount();
    for (const type of ['wheel', 'touchstart', 'keydown', 'pointerdown']) {
      expect(removeEventListener).toHaveBeenCalledWith(
        type,
        expect.any(Function),
      );
    }
    expect(disconnect).toHaveBeenCalled();
    await pause();
    expect(scrollIntoView).not.toHaveBeenCalled();
  });

  // Felgränsen och tidsgränsen (andra varvet, D105).
  const LOAD_ERROR_TEXT =
    'Den här delen av sidan kunde inte laddas. Kontrollera anslutningen och ladda om sidan.';

  async function withFailingSection(
    section: 'Premises' | 'HowItWorks',
    check: () => Promise<void>,
  ) {
    const specifier = `./sections/${section}`;
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    vi.resetModules();
    vi.doMock(specifier, async () => {
      throw new TypeError(
        `Failed to fetch dynamically imported module: /assets/${section}.js`,
      );
    });
    try {
      const { LandingPage: Fresh } = await import('./LandingPage');
      render(
        <MemoryRouter initialEntries={['/']}>
          <Fresh />
        </MemoryRouter>,
      );
      await check();
    } finally {
      vi.doUnmock(specifier);
    }
  }

  function wrapperOf(id: string): HTMLElement {
    const wrapper = document.getElementById(id);
    if (wrapper === null) throw new Error(`Inget omslag ${id}.`);
    return wrapper;
  }

  it('Lokalerna som inte laddar ger felrutan och resten av sidan står kvar', async () => {
    window.history.pushState({}, '', '/');
    await withFailingSection('Premises', async () => {
      expect(
        await within(wrapperOf('lokalerna')).findByText(LOAD_ERROR_TEXT),
      ).toBeInTheDocument();
      expect(
        screen.getByRole('heading', {
          level: 1,
          name: 'Boka föreningens lokaler utan krångel',
        }),
      ).toBeInTheDocument();
      expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
      expect(screen.getByRole('banner')).toBeInTheDocument();
      expect(
        await screen.findByRole('heading', {
          level: 2,
          name: 'Så fungerar det',
        }),
      ).toBeInTheDocument();
      await waitFor(() =>
        expect(wrapperOf('lokalerna')).not.toHaveAttribute('aria-busy'),
      );
    });
  });

  it('Så fungerar det som inte laddar ger felrutan och resten av sidan står kvar', async () => {
    window.history.pushState({}, '', '/');
    await withFailingSection('HowItWorks', async () => {
      expect(
        await within(wrapperOf('sa-fungerar-det')).findByText(LOAD_ERROR_TEXT),
      ).toBeInTheDocument();
      expect(
        screen.getByRole('heading', {
          level: 1,
          name: 'Boka föreningens lokaler utan krångel',
        }),
      ).toBeInTheDocument();
      expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
      expect(screen.getByRole('banner')).toBeInTheDocument();
      expect(
        await screen.findByRole('heading', { level: 2, name: 'Lokalerna' }),
      ).toBeInTheDocument();
      await waitFor(() =>
        expect(wrapperOf('sa-fungerar-det')).not.toHaveAttribute('aria-busy'),
      );
    });
  });

  it('rullar till ankaret när en sektion ovanför inte laddar', async () => {
    window.history.pushState({}, '', '/#lokalerna');
    await withFailingSection('HowItWorks', async () => {
      await waitFor(() => expect(scrollIntoView).toHaveBeenCalledTimes(1));
      expect(scrollIntoView.mock.contexts[0]).toBe(
        document.getElementById('lokalerna'),
      );
    });
  });

  it('rullar till ankaret när målets sektion inte laddar', async () => {
    window.history.pushState({}, '', '/#lokalerna');
    await withFailingSection('Premises', async () => {
      await waitFor(() => expect(scrollIntoView).toHaveBeenCalledTimes(1));
      expect(scrollIntoView.mock.contexts[0]).toBe(
        document.getElementById('lokalerna'),
      );
    });
  });

  // Premises laddas före grinden, så att inget efter release() väntar på att
  // en modul ska laddas (1.17, D110). Gränserna står i testmiljön (D111).
  it('ger upp efter 10 s om en sektion aldrig laddar', async () => {
    window.history.pushState({}, '', '/#lokalerna');
    let release!: () => void;
    const gate = new Promise<void>((r) => {
      release = r;
    });
    vi.resetModules();
    const premises = await vi.importActual<
      typeof import('./sections/Premises')
    >('./sections/Premises');
    vi.doMock('./sections/Premises', async () => {
      await gate;
      return premises;
    });
    try {
      const { LandingPage: Fresh } = await import('./LandingPage');
      const removeEventListener = vi.spyOn(window, 'removeEventListener');
      const disconnect = vi.spyOn(MutationObserver.prototype, 'disconnect');
      vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
      render(
        <MemoryRouter initialEntries={['/']}>
          <Fresh />
        </MemoryRouter>,
      );
      act(() => {
        vi.advanceTimersByTime(9_999);
      });
      expect(removeEventListener).not.toHaveBeenCalledWith(
        'wheel',
        expect.any(Function),
      );
      act(() => {
        vi.advanceTimersByTime(1);
      });
      for (const type of ['wheel', 'touchstart', 'keydown', 'pointerdown']) {
        expect(removeEventListener).toHaveBeenCalledWith(
          type,
          expect.any(Function),
        );
      }
      expect(disconnect).toHaveBeenCalled();
      vi.useRealTimers();
      release();
      await screen.findByRole('heading', { level: 2, name: 'Lokalerna' });
      await pause();
      expect(scrollIntoView).not.toHaveBeenCalled();
    } finally {
      vi.useRealTimers();
      vi.doUnmock('./sections/Premises');
    }
  });

  it('tar bort tidsgränsen när den har rullat', async () => {
    window.history.pushState({}, '', '/#sa-fungerar-det');
    const setTimeoutSpy = vi.spyOn(globalThis, 'setTimeout');
    const clearTimeoutSpy = vi.spyOn(globalThis, 'clearTimeout');
    renderPage();
    const call = setTimeoutSpy.mock.calls.findIndex(([, ms]) => ms === 10_000);
    expect(call).toBeGreaterThanOrEqual(0);
    const timer = setTimeoutSpy.mock.results[call].value as unknown;
    await waitFor(() => expect(scrollIntoView).toHaveBeenCalledTimes(1));
    expect(clearTimeoutSpy).toHaveBeenCalledWith(timer);
  });
});
