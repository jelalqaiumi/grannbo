import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { lazy, type JSX } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { LazySection } from './LazySection';

class StubIntersectionObserver {
  readonly callback: IntersectionObserverCallback;
  readonly options: IntersectionObserverInit | undefined;
  readonly observed: Element[] = [];
  readonly observe = vi.fn((element: Element) => {
    this.observed.push(element);
  });
  readonly disconnect = vi.fn();

  constructor(
    callback: IntersectionObserverCallback,
    options?: IntersectionObserverInit,
  ) {
    this.callback = callback;
    this.options = options;
    observers.push(this);
  }
}

let observers: StubIntersectionObserver[] = [];

const SKELETON_CLASSES = [
  'bg-primary-100',
  'motion-safe:animate-pulse',
  'rounded-lg',
  'mx-auto',
  'w-full',
  'max-w-content',
  'min-h-[40rem]',
].sort();

function testSection() {
  return lazy(() =>
    Promise.resolve({ default: (): JSX.Element => <h2>Testsektion</h2> }),
  );
}

function neverLoadingSection() {
  return lazy(
    () => new Promise<{ default: () => JSX.Element }>(() => undefined),
  );
}

function failingSection() {
  return lazy<() => JSX.Element>(() =>
    Promise.reject(
      new TypeError(
        'Failed to fetch dynamically imported module: /assets/Test.js',
      ),
    ),
  );
}

const LOAD_ERROR_TEXT =
  'Den här delen av sidan kunde inte laddas. Kontrollera anslutningen och ladda om sidan.';

function renderSection(component = testSection()) {
  const result = render(
    <LazySection
      id="sa-fungerar-det"
      component={component}
      minHeightClass="min-h-[40rem]"
    />,
  );
  const wrapper = result.container.firstElementChild;
  if (wrapper === null) throw new Error('Inget omslag renderades.');
  return { ...result, wrapper };
}

function classSet(element: Element): string[] {
  return (element.getAttribute('class') ?? '').split(' ').sort();
}

async function advance(ms: number): Promise<void> {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(ms);
  });
}

function mounted(): boolean {
  return screen.queryByRole('heading', { name: 'Testsektion' }) !== null;
}

function intersect(isIntersecting: boolean): void {
  const observer = observers[0];
  act(() => {
    observer.callback(
      [{ isIntersecting } as IntersectionObserverEntry],
      observer as unknown as IntersectionObserver,
    );
  });
}

describe('LazySection', () => {
  beforeEach(() => {
    observers = [];
    vi.useFakeTimers();
    vi.stubGlobal('IntersectionObserver', StubIntersectionObserver);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
    vi.restoreAllMocks();
    Reflect.deleteProperty(document, 'readyState');
    window.history.pushState({}, '', '/');
  });

  it('omslaget har id och scroll-mt-4 från början', () => {
    const { wrapper } = renderSection();
    expect(wrapper.id).toBe('sa-fungerar-det');
    expect(classSet(wrapper)).toEqual(['scroll-mt-4']);
  });

  it('visar Skeleton och aria-busy innan sektionen syns', () => {
    const { wrapper } = renderSection();
    expect(wrapper).toHaveAttribute('aria-busy', 'true');
    const skeleton = wrapper.firstElementChild;
    if (skeleton === null) throw new Error('Ingen Skeleton renderades.');
    expect(classSet(skeleton)).toEqual(SKELETON_CLASSES);
    expect(mounted()).toBe(false);
  });

  it('Skeleton har sina klasser', () => {
    const { wrapper } = renderSection();
    const skeleton = wrapper.firstElementChild;
    if (skeleton === null) throw new Error('Ingen Skeleton renderades.');
    expect(classSet(skeleton)).toEqual(SKELETON_CLASSES);
  });

  it('observerar omslaget med rootMargin 400px 0px', () => {
    const { wrapper } = renderSection();
    expect(observers).toHaveLength(1);
    expect(observers[0].options).toEqual({ rootMargin: '400px 0px' });
    expect(observers[0].observe).toHaveBeenCalledTimes(1);
    expect(observers[0].observed).toEqual([wrapper]);
  });

  it('monteras när IntersectionObserver ser omslaget', async () => {
    renderSection();
    intersect(true);
    await advance(0);
    expect(mounted()).toBe(true);
  });

  it('monteras inte när omslaget inte syns', async () => {
    renderSection();
    intersect(false);
    await advance(0);
    expect(mounted()).toBe(false);
  });

  it('monteras 200 ms efter load', async () => {
    expect(document.readyState).toBe('complete');
    renderSection();
    await advance(199);
    expect(mounted()).toBe(false);
    await advance(1);
    expect(mounted()).toBe(true);
  });

  it('väntar på load när sidan laddar', async () => {
    Object.defineProperty(document, 'readyState', {
      value: 'loading',
      configurable: true,
    });
    renderSection();
    await advance(1000);
    expect(mounted()).toBe(false);
    act(() => {
      window.dispatchEvent(new Event('load'));
    });
    await advance(199);
    expect(mounted()).toBe(false);
    await advance(1);
    expect(mounted()).toBe(true);
  });

  it('monteras direkt när adressen har ett ankare', async () => {
    window.history.pushState({}, '', '/#x');
    renderSection();
    await advance(0);
    expect(mounted()).toBe(true);
    expect(observers).toHaveLength(0);
  });

  it('monteras direkt utan IntersectionObserver', async () => {
    vi.stubGlobal('IntersectionObserver', undefined);
    renderSection();
    await advance(0);
    expect(mounted()).toBe(true);
  });

  it('visar Skeleton medan komponenten laddas', async () => {
    vi.stubGlobal('IntersectionObserver', undefined);
    const { wrapper } = renderSection(neverLoadingSection());
    await advance(0);
    const skeleton = wrapper.firstElementChild;
    if (skeleton === null) throw new Error('Ingen Skeleton renderades.');
    expect(classSet(skeleton)).toEqual(SKELETON_CLASSES);
    expect(wrapper).toHaveAttribute('aria-busy', 'true');
  });

  it('aria-busy försvinner när sektionen laddat', async () => {
    vi.stubGlobal('IntersectionObserver', undefined);
    const { wrapper } = renderSection();
    expect(wrapper).toHaveAttribute('aria-busy', 'true');
    await advance(0);
    expect(mounted()).toBe(true);
    expect(wrapper).not.toHaveAttribute('aria-busy');
  });

  it('städar vid avmontering', () => {
    const setTimeoutSpy = vi.spyOn(globalThis, 'setTimeout');
    const clearTimeoutSpy = vi.spyOn(globalThis, 'clearTimeout');
    const removeListenerSpy = vi.spyOn(window, 'removeEventListener');
    const { unmount } = renderSection();
    const call = setTimeoutSpy.mock.calls.findIndex(([, ms]) => ms === 200);
    expect(call).toBeGreaterThanOrEqual(0);
    const timer = setTimeoutSpy.mock.results[call].value as unknown;
    unmount();
    expect(observers[0].disconnect).toHaveBeenCalledTimes(1);
    expect(removeListenerSpy).toHaveBeenCalledWith(
      'load',
      expect.any(Function),
    );
    expect(clearTimeoutSpy).toHaveBeenCalledWith(timer);
  });

  // Felgränsen (6.9, D105): en komponent som inte går att ladda.
  async function renderFailing() {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    vi.stubGlobal('IntersectionObserver', undefined);
    const result = renderSection(failingSection());
    await advance(0);
    return result;
  }

  it('visar felrutan när komponenten inte går att ladda', async () => {
    const { wrapper } = await renderFailing();
    expect(screen.getByText(LOAD_ERROR_TEXT)).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Ladda om sidan' }),
    ).toBeInTheDocument();
    const box = wrapper.firstElementChild;
    if (box === null) throw new Error('Ingen felruta renderades.');
    expect(classSet(box)).not.toEqual(SKELETON_CLASSES);
  });

  it('aria-busy försvinner när komponenten inte går att ladda', async () => {
    const { wrapper } = await renderFailing();
    expect(wrapper).not.toHaveAttribute('aria-busy');
  });

  it('felrutan har ingen roll', async () => {
    const { wrapper } = await renderFailing();
    expect(screen.queryByRole('alert')).toBeNull();
    expect(screen.queryByRole('status')).toBeNull();
    expect(wrapper.firstElementChild).not.toHaveAttribute('role');
  });

  it('felrutan har sina klasser', async () => {
    const { wrapper } = await renderFailing();
    const box = wrapper.firstElementChild;
    if (box === null) throw new Error('Ingen felruta renderades.');
    expect(classSet(box)).toEqual([
      'flex',
      'flex-col',
      'gap-4',
      'items-start',
      'max-w-content',
      'md:px-8',
      'mx-auto',
      'px-4',
      'py-16',
      'w-full',
    ]);
    const text = box.querySelector('p');
    if (text === null) throw new Error('Ingen text renderades.');
    expect(classSet(text)).toEqual(['text-neutral-600']);
    expect(
      classSet(screen.getByRole('button', { name: 'Ladda om sidan' })),
    ).toEqual(
      'inline-flex items-center justify-center gap-2 rounded-md font-medium focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-60 border-2 border-primary-900 bg-transparent text-primary-900 outline-primary-900 not-disabled:hover:bg-primary-100 h-11 px-5 text-base'
        .split(' ')
        .sort(),
    );
  });

  it('Ladda om sidan laddar om sidan', async () => {
    const go = vi
      .spyOn(window.history, 'go')
      .mockImplementation(() => undefined);
    await renderFailing();
    fireEvent.click(screen.getByRole('button', { name: 'Ladda om sidan' }));
    expect(go).toHaveBeenCalledTimes(1);
    expect(go).toHaveBeenCalledWith(0);
  });

  it('omslaget behåller id och scroll-mt-4 när komponenten inte går att ladda', async () => {
    const { wrapper } = await renderFailing();
    expect(wrapper.id).toBe('sa-fungerar-det');
    expect(classSet(wrapper)).toEqual(['scroll-mt-4']);
  });

  it('en sektion som fallerar påverkar inte en annan', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    vi.stubGlobal('IntersectionObserver', undefined);
    const { container } = render(
      <>
        <LazySection
          id="sa-fungerar-det"
          component={failingSection()}
          minHeightClass="min-h-[40rem]"
        />
        <LazySection
          id="lokalerna"
          component={testSection()}
          minHeightClass="min-h-[60rem]"
        />
      </>,
    );
    await advance(0);
    const failing = container.querySelector<HTMLElement>('#sa-fungerar-det');
    const loading = container.querySelector<HTMLElement>('#lokalerna');
    if (failing === null || loading === null)
      throw new Error('Omslagen renderades inte.');
    expect(
      within(loading).getByRole('heading', { name: 'Testsektion' }),
    ).toBeInTheDocument();
    expect(screen.getAllByText(LOAD_ERROR_TEXT)).toHaveLength(1);
    expect(within(failing).getByText(LOAD_ERROR_TEXT)).toBeInTheDocument();
  });
});
