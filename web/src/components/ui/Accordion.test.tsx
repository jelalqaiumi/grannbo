import { render, screen } from '@testing-library/react';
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
import { Accordion, type AccordionItem } from './Accordion';

const ITEMS: readonly AccordionItem[] = [
  { id: 'forsta', title: 'Första frågan', content: 'Första svaret' },
  { id: 'andra', title: 'Andra frågan', content: 'Andra svaret' },
];

function classSet(element: Element): string[] {
  return (element.getAttribute('class') ?? '').split(' ').sort();
}

function buttonOf(name: string): HTMLElement {
  return screen.getByRole('button', { name });
}

describe('Accordion', () => {
  it('standardläget är stängt', () => {
    render(<Accordion items={ITEMS} headingLevel={3} />);
    expect(buttonOf('Första frågan')).toHaveAttribute('aria-expanded', 'false');
    expect(buttonOf('Andra frågan')).toHaveAttribute('aria-expanded', 'false');
    expect(screen.getByText('Första svaret')).not.toBeVisible();
  });

  it('klick öppnar och stänger', async () => {
    const user = userEvent.setup();
    render(<Accordion items={ITEMS} headingLevel={3} />);
    const button = buttonOf('Första frågan');
    await user.click(button);
    expect(button).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText('Första svaret')).toBeVisible();
    await user.click(button);
    expect(button).toHaveAttribute('aria-expanded', 'false');
    expect(screen.getByText('Första svaret')).not.toBeVisible();
  });

  it('Enter växlar', async () => {
    const user = userEvent.setup();
    render(<Accordion items={ITEMS} headingLevel={3} />);
    await user.tab();
    expect(buttonOf('Första frågan')).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(buttonOf('Första frågan')).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText('Första svaret')).toBeVisible();
  });

  it('mellanslag växlar', async () => {
    const user = userEvent.setup();
    render(<Accordion items={ITEMS} headingLevel={3} />);
    await user.tab();
    expect(buttonOf('Första frågan')).toHaveFocus();
    await user.keyboard(' ');
    expect(buttonOf('Första frågan')).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText('Första svaret')).toBeVisible();
  });

  it('Tab går till nästa rubrikknapp', async () => {
    const user = userEvent.setup();
    render(<Accordion items={ITEMS} headingLevel={3} />);
    await user.tab();
    await user.tab();
    expect(buttonOf('Andra frågan')).toHaveFocus();
  });

  it('flera kan vara öppna samtidigt', async () => {
    const user = userEvent.setup();
    render(<Accordion items={ITEMS} headingLevel={3} />);
    await user.click(buttonOf('Första frågan'));
    await user.click(buttonOf('Andra frågan'));
    expect(buttonOf('Första frågan')).toHaveAttribute('aria-expanded', 'true');
    expect(buttonOf('Andra frågan')).toHaveAttribute('aria-expanded', 'true');
  });

  it('aria-controls pekar på panelen', () => {
    render(<Accordion items={ITEMS} headingLevel={3} />);
    const first = buttonOf('Första frågan').getAttribute('aria-controls');
    const second = buttonOf('Andra frågan').getAttribute('aria-controls');
    expect(first).not.toBeNull();
    expect(second).not.toBeNull();
    expect(document.getElementById(first!)).toHaveTextContent('Första svaret');
    expect(document.getElementById(second!)).toHaveTextContent('Andra svaret');
    expect(first).not.toBe(second);
  });

  it('två listor får olika id', () => {
    render(
      <>
        <Accordion items={ITEMS} headingLevel={3} />
        <Accordion items={ITEMS} headingLevel={3} />
      </>,
    );
    const ids = screen
      .getAllByRole('button')
      .map((button) => button.getAttribute('aria-controls'));
    expect(ids).toHaveLength(4);
    expect(new Set(ids).size).toBe(4);
  });

  function expectHeadings(level: 2 | 3 | 4, tagName: string): void {
    const headings = screen.getAllByRole('heading', { level });
    expect(headings).toHaveLength(2);
    expect(headings[0].tagName).toBe(tagName);
    expect(headings[1].tagName).toBe(tagName);
    expect(headings[0]).toContainElement(buttonOf('Första frågan'));
    expect(headings[1]).toContainElement(buttonOf('Andra frågan'));
  }

  it('rubriknivå 2 ger h2', () => {
    render(<Accordion items={ITEMS} headingLevel={2} />);
    expectHeadings(2, 'H2');
  });

  it('rubriknivå 3 ger h3', () => {
    render(<Accordion items={ITEMS} headingLevel={3} />);
    expectHeadings(3, 'H3');
  });

  it('rubriknivå 4 ger h4', () => {
    render(<Accordion items={ITEMS} headingLevel={4} />);
    expectHeadings(4, 'H4');
  });

  it('knappen har typ button', () => {
    render(<Accordion items={ITEMS} headingLevel={3} />);
    expect(buttonOf('Första frågan')).toHaveAttribute('type', 'button');
  });

  it('pilen roteras bara när panelen är öppen', async () => {
    const user = userEvent.setup();
    render(<Accordion items={ITEMS} headingLevel={3} />);
    const button = buttonOf('Första frågan');
    const icon = button.querySelector('svg')!;
    expect(classSet(icon)).toEqual([
      'motion-safe:transition-transform',
      'shrink-0',
    ]);
    await user.click(button);
    expect(classSet(icon)).toEqual([
      'motion-safe:transition-transform',
      'rotate-180',
      'shrink-0',
    ]);
  });

  it('omslag, knapp och panel har sina klasser', () => {
    const { container } = render(<Accordion items={ITEMS} headingLevel={3} />);
    expect(classSet(container.firstElementChild!)).toEqual(
      [
        'divide-y',
        'divide-neutral-300',
        'border-y',
        'border-neutral-300',
      ].sort(),
    );
    expect(classSet(buttonOf('Första frågan'))).toEqual(
      [
        'flex',
        'w-full',
        'items-center',
        'justify-between',
        'gap-4',
        'py-5',
        'text-left',
        'font-heading',
        'text-xl',
        'font-semibold',
        'text-primary-900',
        'outline-primary-900',
        'focus-visible:outline-2',
        'focus-visible:outline-offset-2',
      ].sort(),
    );
    expect(classSet(screen.getByText('Första svaret'))).toEqual(['pb-5']);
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
      expect(() =>
        render(
          <Accordion
            items={[{ id: 'tom', title: '', content: 'Svar' }]}
            headingLevel={3}
          />,
        ),
      ).toThrow(new Error('Accordion: title får inte vara tom.'));
    });

    it('title med bara mellanslag kastar', () => {
      expect(() =>
        render(
          <Accordion
            items={[{ id: 'tom', title: '   ', content: 'Svar' }]}
            headingLevel={3}
          />,
        ),
      ).toThrow(new Error('Accordion: title får inte vara tom.'));
    });
  });
});
