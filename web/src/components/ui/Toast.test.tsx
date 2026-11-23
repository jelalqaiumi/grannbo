import { act, renderHook, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
  type MockInstance,
} from 'vitest';
import { ToastProvider } from './Toast';
import { useToast, type ToastApi, type ToastOptions } from './toastContext';

const BASE = [
  'pointer-events-auto',
  'flex',
  'w-full',
  'max-w-sm',
  'items-start',
  'gap-3',
  'rounded-lg',
  'p-4',
  'shadow-lg',
];
const INFO = ['bg-white', 'text-primary-900'];
const SUCCESS = ['bg-success-100', 'text-success-700'];
const ERROR = ['bg-danger-100', 'text-danger-700'];

function classSet(element: Element): string[] {
  return (element.getAttribute('class') ?? '').split(' ').sort();
}

function expected(...groups: string[][]): string[] {
  return groups.flat().sort();
}

function setup(): { current: ToastApi } {
  const { result } = renderHook(() => useToast(), { wrapper: ToastProvider });
  return result;
}

function show(api: { current: ToastApi }, options: ToastOptions): string {
  let id = '';
  act(() => {
    id = api.current.show(options);
  });
  return id;
}

function toastOf(title: string): HTMLElement {
  return screen.getByText(title).parentElement!.parentElement!;
}

function advance(ms: number): void {
  act(() => {
    vi.advanceTimersByTime(ms);
  });
}

describe('ToastProvider', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.stubGlobal('jest', { advanceTimersByTime: vi.advanceTimersByTime });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  function user() {
    return userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
  }

  it('behållarna finns före första notisen', () => {
    setup();
    expect(screen.getByRole('region', { name: 'Notiser' })).toBeInTheDocument();
    expect(screen.getByRole('status')).toBeEmptyDOMElement();
    expect(screen.getByRole('alert')).toBeEmptyDOMElement();
  });

  it('info hamnar i status', () => {
    const api = setup();
    show(api, { title: 'Sparat', variant: 'info' });
    expect(
      within(screen.getByRole('status')).getByText('Sparat'),
    ).toBeVisible();
    expect(screen.getByRole('alert')).toBeEmptyDOMElement();
  });

  it('success hamnar i status', () => {
    const api = setup();
    show(api, { title: 'Sparat', variant: 'success' });
    expect(
      within(screen.getByRole('status')).getByText('Sparat'),
    ).toBeVisible();
    expect(screen.getByRole('alert')).toBeEmptyDOMElement();
  });

  it('error hamnar i alert och inte i status', () => {
    const api = setup();
    show(api, { title: 'Något gick fel', variant: 'error' });
    expect(
      within(screen.getByRole('alert')).getByText('Något gick fel'),
    ).toBeVisible();
    expect(
      within(screen.getByRole('status')).queryByText('Något gick fel'),
    ).toBeNull();
  });

  it('standardvärden ger variant info', () => {
    const api = setup();
    show(api, { title: 'Sparat' });
    expect(classSet(toastOf('Sparat'))).toEqual(expected(BASE, INFO));
  });

  it('variant info ger sina klasser', () => {
    const api = setup();
    show(api, { title: 'Sparat', variant: 'info' });
    expect(classSet(toastOf('Sparat'))).toEqual(expected(BASE, INFO));
  });

  it('variant success ger sina klasser', () => {
    const api = setup();
    show(api, { title: 'Sparat', variant: 'success' });
    expect(classSet(toastOf('Sparat'))).toEqual(expected(BASE, SUCCESS));
  });

  it('variant error ger sina klasser', () => {
    const api = setup();
    show(api, { title: 'Något gick fel', variant: 'error' });
    expect(classSet(toastOf('Något gick fel'))).toEqual(expected(BASE, ERROR));
  });

  it('regionen och behållarna har sina klasser', () => {
    setup();
    expect(classSet(screen.getByRole('region', { name: 'Notiser' }))).toEqual(
      expected([
        'pointer-events-none',
        'fixed',
        'inset-x-4',
        'bottom-4',
        'z-50',
        'flex',
        'flex-col',
        'items-end',
        'gap-2',
        'outline-none',
      ]),
    );
    const stack = expected(['flex', 'flex-col', 'items-end', 'gap-2']);
    expect(classSet(screen.getByRole('status'))).toEqual(stack);
    expect(classSet(screen.getByRole('alert'))).toEqual(stack);
  });

  it('rubrik, beskrivning och stängknapp har sina klasser', () => {
    const api = setup();
    show(api, { title: 'Sparat', description: 'Bokningen är sparad.' });
    const title = screen.getByText('Sparat');
    expect(classSet(title.parentElement!)).toEqual(['flex-1']);
    expect(classSet(title)).toEqual(['font-semibold']);
    expect(classSet(screen.getByText('Bokningen är sparad.'))).toEqual([
      'mt-1',
      'text-sm',
    ]);
    expect(
      classSet(screen.getByRole('button', { name: 'Stäng notis' })),
    ).toEqual(
      expected([
        'shrink-0',
        'rounded-sm',
        'p-1',
        'outline-current',
        'focus-visible:outline-2',
        'focus-visible:outline-offset-2',
      ]),
    );
  });

  it('visar rubrik och beskrivning', () => {
    const api = setup();
    show(api, { title: 'Sparat', description: 'Bokningen är sparad.' });
    const text = screen.getByText('Sparat').parentElement!;
    expect(text.children).toHaveLength(2);
    expect(text.children[0]).toHaveTextContent('Sparat');
    expect(text.children[1].tagName).toBe('P');
    expect(text.children[1]).toHaveTextContent('Bokningen är sparad.');
  });

  it('utan beskrivning renderas bara rubriken', () => {
    const api = setup();
    show(api, { title: 'Sparat' });
    const text = screen.getByText('Sparat').parentElement!;
    expect(text.children).toHaveLength(1);
    expect(text.children[0]).toHaveTextContent('Sparat');
  });

  it('description="" renderas inte', () => {
    const api = setup();
    show(api, { title: 'Sparat', description: '' });
    const text = screen.getByText('Sparat').parentElement!;
    expect(text.children).toHaveLength(1);
    expect(text.children[0]).toHaveTextContent('Sparat');
  });

  it('id är unikt per notis', () => {
    const api = setup();
    const first = show(api, { title: 'Sparat' });
    const second = show(api, { title: 'Bokningen är sparad.' });
    expect([first, second]).toEqual(['toast-1', 'toast-2']);
  });

  describe('fel i show', () => {
    let spy: MockInstance<typeof console.error>;
    beforeEach(() => {
      spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    });
    afterEach(() => {
      spy.mockRestore();
    });

    it('tom title kastar', () => {
      const api = setup();
      expect(() => show(api, { title: '' })).toThrow(
        new Error('Toast: title får inte vara tom.'),
      );
    });

    it('title med bara mellanslag kastar', () => {
      const api = setup();
      expect(() => show(api, { title: '   ' })).toThrow(
        new Error('Toast: title får inte vara tom.'),
      );
    });

    it('durationMs 1.5 kastar', () => {
      const api = setup();
      expect(() => show(api, { title: 'Sparat', durationMs: 1.5 })).toThrow(
        new Error(
          'Toast: durationMs måste vara ett heltal som är 0 eller större.',
        ),
      );
    });

    it('durationMs -1 kastar', () => {
      const api = setup();
      expect(() => show(api, { title: 'Sparat', durationMs: -1 })).toThrow(
        new Error(
          'Toast: durationMs måste vara ett heltal som är 0 eller större.',
        ),
      );
    });

    it('durationMs 2147483648 kastar', () => {
      const api = setup();
      expect(() =>
        show(api, { title: 'Sparat', durationMs: 2147483648 }),
      ).toThrow(new Error('Toast: durationMs får vara högst 2147483647.'));
    });
  });

  it('stängs efter 5000 ms som standard', () => {
    const api = setup();
    show(api, { title: 'Sparat' });
    advance(4999);
    expect(screen.getByText('Sparat')).toBeInTheDocument();
    advance(1);
    expect(screen.queryByText('Sparat')).toBeNull();
  });

  it('error stängs inte av sig själv', () => {
    const api = setup();
    show(api, { title: 'Något gick fel', variant: 'error' });
    advance(60000);
    expect(screen.getByText('Något gick fel')).toBeInTheDocument();
  });

  it('durationMs 0 stänger aldrig', () => {
    const api = setup();
    show(api, { title: 'Sparat', durationMs: 0 });
    advance(60000);
    expect(screen.getByText('Sparat')).toBeInTheDocument();
  });

  it('durationMs 1 stänger efter 1 ms', () => {
    const api = setup();
    show(api, { title: 'Sparat', durationMs: 1 });
    advance(0);
    expect(screen.getByText('Sparat')).toBeInTheDocument();
    advance(1);
    expect(screen.queryByText('Sparat')).toBeNull();
  });

  it('durationMs 2147483647 stänger inte direkt', async () => {
    vi.useRealTimers();
    const api = setup();
    show(api, { title: 'Sparat', durationMs: 2147483647 });
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 50));
    });
    expect(screen.getByText('Sparat')).toBeInTheDocument();
  });

  it('en ny notis startar inte om tiden för en äldre', () => {
    const api = setup();
    show(api, { title: 'Sparat' });
    advance(3000);
    show(api, { title: 'Bokningen är sparad.' });
    advance(2000);
    expect(screen.queryByText('Sparat')).toBeNull();
    expect(screen.getByText('Bokningen är sparad.')).toBeInTheDocument();
  });

  it('stängknappen stänger med klick', async () => {
    const api = setup();
    show(api, { title: 'Sparat' });
    await user().click(screen.getByRole('button', { name: 'Stäng notis' }));
    expect(screen.queryByText('Sparat')).toBeNull();
  });

  it('Tab och Enter stänger', async () => {
    const api = setup();
    show(api, { title: 'Sparat' });
    const u = user();
    await u.tab();
    expect(screen.getByRole('button', { name: 'Stäng notis' })).toHaveFocus();
    await u.keyboard('{Enter}');
    expect(screen.queryByText('Sparat')).toBeNull();
  });

  it('Escape stänger', async () => {
    const api = setup();
    show(api, { title: 'Sparat' });
    const u = user();
    await u.tab();
    await u.keyboard('{Escape}');
    expect(screen.queryByText('Sparat')).toBeNull();
  });

  it('annan tangent än Escape stänger inte', async () => {
    const api = setup();
    show(api, { title: 'Sparat' });
    const u = user();
    await u.tab();
    await u.keyboard('a');
    expect(screen.getByText('Sparat')).toBeInTheDocument();
  });

  it('fokus flyttas till Notiser när notisen stängs', async () => {
    const api = setup();
    show(api, { title: 'Sparat' });
    const u = user();
    await u.tab();
    await u.keyboard('{Escape}');
    expect(screen.getByRole('region', { name: 'Notiser' })).toHaveFocus();
  });

  it('dismiss stänger utan att flytta fokus', () => {
    const api = setup();
    const id = show(api, { title: 'Sparat' });
    act(() => {
      api.current.dismiss(id);
    });
    expect(screen.queryByText('Sparat')).toBeNull();
    expect(screen.getByRole('region', { name: 'Notiser' })).not.toHaveFocus();
  });

  it('stänger bara sin egen notis', async () => {
    const api = setup();
    show(api, { title: 'Sparat' });
    show(api, { title: 'Bokningen är sparad.' });
    await user().click(
      within(toastOf('Sparat')).getByRole('button', { name: 'Stäng notis' }),
    );
    expect(screen.queryByText('Sparat')).toBeNull();
    expect(screen.getByText('Bokningen är sparad.')).toBeInTheDocument();
  });

  it('pausar när pekaren är över notisen', async () => {
    const api = setup();
    show(api, { title: 'Sparat' });
    await user().hover(toastOf('Sparat'));
    advance(10000);
    expect(screen.getByText('Sparat')).toBeInTheDocument();
  });

  it('fortsätter när pekaren lämnar notisen', async () => {
    const api = setup();
    show(api, { title: 'Sparat' });
    const u = user();
    await u.hover(toastOf('Sparat'));
    advance(10000);
    await u.unhover(toastOf('Sparat'));
    advance(5000);
    expect(screen.queryByText('Sparat')).toBeNull();
  });

  it('pausar när fokus är i notisen', async () => {
    const api = setup();
    show(api, { title: 'Sparat' });
    await user().tab();
    advance(10000);
    expect(screen.getByText('Sparat')).toBeInTheDocument();
  });

  it('fortsätter när fokus lämnar notisen', async () => {
    const api = setup();
    show(api, { title: 'Sparat' });
    await user().tab();
    advance(10000);
    const button = screen.getByRole('button', { name: 'Stäng notis' });
    act(() => {
      button.blur();
    });
    advance(5000);
    expect(screen.queryByText('Sparat')).toBeNull();
  });
});
