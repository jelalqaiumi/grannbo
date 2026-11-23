import { render, screen } from '@testing-library/react';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
  type MockInstance,
} from 'vitest';
import { EmptyState } from './EmptyState';

const TITLE = 'Sidan finns inte';
const DESCRIPTION = 'Adressen kan vara felstavad.';

function wrapperOf(container: HTMLElement): Element {
  const wrapper = container.firstElementChild;
  if (wrapper === null) throw new Error('Inget omslag renderades.');
  return wrapper;
}

function classSet(element: Element): string[] {
  return (element.getAttribute('class') ?? '').split(' ').sort();
}

describe('EmptyState', () => {
  it('standardvärden ger rubriknivå 2', () => {
    render(<EmptyState title={TITLE} />);
    const heading = screen.getByRole('heading', { level: 2 });
    expect(heading.tagName).toBe('H2');
    expect(heading).toHaveTextContent(TITLE);
  });

  it('rubriknivå 1 ger h1', () => {
    render(<EmptyState title={TITLE} headingLevel={1} />);
    expect(screen.getByRole('heading', { name: TITLE }).tagName).toBe('H1');
  });

  it('rubriknivå 3 ger h3', () => {
    render(<EmptyState title={TITLE} headingLevel={3} />);
    expect(screen.getByRole('heading', { name: TITLE }).tagName).toBe('H3');
  });

  it('utan valfria delar renderas bara rubriken', () => {
    const { container } = render(<EmptyState title={TITLE} />);
    const children = wrapperOf(container).children;
    expect(children).toHaveLength(1);
    expect(children[0].tagName).toBe('H2');
    expect(children[0]).toHaveTextContent(TITLE);
  });

  it('med alla delar renderas ikon, beskrivning och åtgärd i ordning', () => {
    const { container } = render(
      <EmptyState
        title={TITLE}
        description={DESCRIPTION}
        icon={<svg data-testid="ikon" />}
        action={<a href="/">Till startsidan</a>}
      />,
    );
    const children = wrapperOf(container).children;
    expect(children).toHaveLength(4);
    expect(children[0].tagName).toBe('SPAN');
    expect(children[0]).toHaveAttribute('aria-hidden', 'true');
    expect(children[0]).toContainElement(screen.getByTestId('ikon'));
    expect(children[1].tagName).toBe('H2');
    expect(children[1]).toHaveTextContent(TITLE);
    expect(children[2].tagName).toBe('P');
    expect(children[2]).toHaveTextContent(DESCRIPTION);
    expect(children[3].tagName).toBe('DIV');
    expect(children[3]).toContainElement(
      screen.getByRole('link', { name: 'Till startsidan' }),
    );
  });

  it('description="" renderas inte', () => {
    const { container } = render(<EmptyState title={TITLE} description="" />);
    const children = wrapperOf(container).children;
    expect(children).toHaveLength(1);
    expect(children[0].tagName).toBe('H2');
  });

  it('omslag, rubrik och beskrivning har sina klasser', () => {
    const { container } = render(
      <EmptyState title={TITLE} description={DESCRIPTION} />,
    );
    const wrapper = wrapperOf(container);
    expect(classSet(wrapper)).toEqual([
      'flex',
      'flex-col',
      'gap-4',
      'items-center',
      'py-16',
      'text-center',
    ]);
    expect(classSet(screen.getByRole('heading', { name: TITLE }))).toEqual([
      'font-heading',
      'font-semibold',
      'text-3xl',
      'text-primary-900',
    ]);
    expect(classSet(screen.getByText(DESCRIPTION))).toEqual([
      'max-w-prose',
      'text-neutral-600',
    ]);
  });

  describe('tom rubrik', () => {
    let spy: MockInstance<typeof console.error>;
    beforeEach(() => {
      spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    });
    afterEach(() => {
      spy.mockRestore();
    });

    it('tom title kastar', () => {
      expect(() => render(<EmptyState title="" />)).toThrow(
        new Error('EmptyState: title får inte vara tom.'),
      );
    });

    it('title med bara mellanslag kastar', () => {
      expect(() => render(<EmptyState title="   " />)).toThrow(
        new Error('EmptyState: title får inte vara tom.'),
      );
    });
  });
});
