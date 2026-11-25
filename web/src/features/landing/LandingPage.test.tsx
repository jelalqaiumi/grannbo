import { render, screen, within } from '@testing-library/react';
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

  it('rullar till ankaret när sidan öppnas med det', () => {
    window.history.pushState({}, '', '/#sa-fungerar-det');
    renderPage();
    expect(scrollIntoView).toHaveBeenCalledTimes(1);
    expect(scrollIntoView).toHaveBeenCalledWith();
    expect(scrollIntoView.mock.contexts[0]).toBe(
      document.getElementById('sa-fungerar-det'),
    );
  });

  it('rullar inte utan ankare', () => {
    window.history.pushState({}, '', '/');
    renderPage();
    expect(scrollIntoView).not.toHaveBeenCalled();
  });

  it('ett ankare som inte finns ger ingen rullning och inget fel', () => {
    window.history.pushState({}, '', '/#finns-inte');
    renderPage();
    expect(scrollIntoView).not.toHaveBeenCalled();
    expect(screen.getByRole('main')).toBeInTheDocument();
  });

  it('rullar en gång vid montering och inte vid klick på Se hur det fungerar', async () => {
    const user = userEvent.setup();
    window.history.pushState({}, '', '/#sa-fungerar-det');
    const { rerender } = renderPage();
    rerender(
      <MemoryRouter initialEntries={['/']}>
        <LandingPage />
      </MemoryRouter>,
    );
    await user.click(screen.getByRole('link', { name: 'Se hur det fungerar' }));
    expect(scrollIntoView).toHaveBeenCalledTimes(1);
  });
});
