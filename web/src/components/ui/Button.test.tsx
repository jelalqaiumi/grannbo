import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef, type ReactNode } from 'react';
import { MemoryRouter } from 'react-router';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
  type MockInstance,
} from 'vitest';
import { Button, ButtonLink } from './Button';

const BASE = [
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
const PRIMARY = [
  'bg-primary-900',
  'text-white',
  'outline-primary-900',
  'not-disabled:hover:bg-primary-800',
];
const ACCENT = [
  'bg-accent-500',
  'text-primary-900',
  'outline-white',
  'not-disabled:hover:bg-white',
];
const SECONDARY = [
  'border-2',
  'border-primary-900',
  'bg-transparent',
  'text-primary-900',
  'outline-primary-900',
  'not-disabled:hover:bg-primary-100',
];
const MD = ['h-11', 'px-5', 'text-base'];
const LG = ['h-12', 'px-6', 'text-lg'];

function classSet(element: Element): string[] {
  return (element.getAttribute('class') ?? '').split(' ').sort();
}

function expected(...groups: string[][]): string[] {
  return groups.flat().sort();
}

function inRouter(ui: ReactNode) {
  return render(
    <MemoryRouter initialEntries={['/integritet']}>{ui}</MemoryRouter>,
  );
}

describe('Button', () => {
  it('har namn, type="button" och klasserna för primary och md', () => {
    render(<Button>Spara</Button>);
    const button = screen.getByRole('button', { name: 'Spara' });
    expect(button).toHaveAttribute('type', 'button');
    expect(classSet(button)).toEqual(expected(BASE, PRIMARY, MD));
  });

  it('har klasserna för secondary och lg', () => {
    render(
      <Button variant="secondary" size="lg">
        Spara
      </Button>,
    );
    expect(classSet(screen.getByRole('button'))).toEqual(
      expected(BASE, SECONDARY, LG),
    );
  });

  it('behåller type="submit"', () => {
    render(<Button type="submit">Skicka</Button>);
    expect(screen.getByRole('button')).toHaveAttribute('type', 'submit');
  });

  it('lägger anroparens className sist', () => {
    render(<Button className="mt-4">Spara</Button>);
    const classes = (
      screen.getByRole('button').getAttribute('class') ?? ''
    ).split(' ');
    expect(classes[classes.length - 1]).toBe('mt-4');
  });

  it('går inte att klicka när den är disabled', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(
      <Button disabled onClick={onClick}>
        Spara
      </Button>,
    );
    const button = screen.getByRole('button');
    expect(button).toBeDisabled();
    await user.click(button);
    expect(onClick).not.toHaveBeenCalled();
  });

  it('nås med Tab och aktiveras med Enter och mellanslag', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Spara</Button>);
    const button = screen.getByRole('button');
    await user.tab();
    expect(button).toHaveFocus();
    expect(button).toHaveClass(
      'focus-visible:outline-2',
      'focus-visible:outline-offset-2',
      'outline-primary-900',
    );
    await user.keyboard('{Enter}');
    expect(onClick).toHaveBeenCalledTimes(1);
    await user.keyboard(' ');
    expect(onClick).toHaveBeenCalledTimes(2);
  });

  it('renderar ikonen först i ett span med aria-hidden="true"', () => {
    render(<Button icon={<svg data-testid="ikon" />}>Pausa</Button>);
    const button = screen.getByRole('button', { name: 'Pausa' });
    const first = button.firstElementChild;
    expect(first?.tagName).toBe('SPAN');
    expect(first).toHaveAttribute('aria-hidden', 'true');
    expect(first).toContainElement(screen.getByTestId('ikon'));
  });

  it('ref pekar på button-elementet', () => {
    const ref = createRef<HTMLButtonElement>();
    render(<Button ref={ref}>Spara</Button>);
    expect(ref.current).toBe(screen.getByRole('button'));
    expect(ref.current?.tagName).toBe('BUTTON');
  });

  it('har inget aria-hidden utan ikon', () => {
    render(<Button>Spara</Button>);
    expect(
      screen.getByRole('button').querySelector('[aria-hidden]'),
    ).toBeNull();
  });
});

describe('ButtonLink', () => {
  it('med to blir en länk till rätt sökväg', () => {
    inRouter(<ButtonLink to="/demo">Testa demon</ButtonLink>);
    expect(screen.getByRole('link', { name: 'Testa demon' })).toHaveAttribute(
      'href',
      '/demo',
    );
  });

  it('med href blir en <a> med exakt det href', () => {
    inRouter(
      <ButtonLink href="#sa-fungerar-det">Se hur det fungerar</ButtonLink>,
    );
    const link = screen.getByRole('link', { name: 'Se hur det fungerar' });
    expect(link.getAttribute('href')).toBe('#sa-fungerar-det');
  });

  it('har klasserna för primary och md utan variant och storlek', () => {
    inRouter(<ButtonLink to="/demo">Testa demon</ButtonLink>);
    expect(classSet(screen.getByRole('link'))).toEqual(
      expected(BASE, PRIMARY, MD),
    );
  });

  it('har klasserna för accent och lg', () => {
    inRouter(
      <ButtonLink to="/demo" variant="accent" size="lg">
        Testa demon
      </ButtonLink>,
    );
    expect(classSet(screen.getByRole('link'))).toEqual(
      expected(BASE, ACCENT, LG),
    );
  });

  it('lägger anroparens className sist på länken', () => {
    inRouter(
      <ButtonLink to="/demo" className="mt-4">
        Testa demon
      </ButtonLink>,
    );
    const classes = (
      screen.getByRole('link').getAttribute('class') ?? ''
    ).split(' ');
    expect(classes[classes.length - 1]).toBe('mt-4');
  });

  it('släpper inte igenom variant och size till DOM', () => {
    inRouter(
      <ButtonLink href="#sa-fungerar-det" variant="accent" size="lg">
        Se hur det fungerar
      </ButtonLink>,
    );
    const link = screen.getByRole('link');
    expect(link).not.toHaveAttribute('variant');
    expect(link).not.toHaveAttribute('size');
  });

  it('ref pekar på a-elementet med to', () => {
    const ref = createRef<HTMLAnchorElement>();
    inRouter(
      <ButtonLink ref={ref} to="/demo">
        Testa demon
      </ButtonLink>,
    );
    expect(ref.current).toBe(screen.getByRole('link'));
    expect(ref.current?.tagName).toBe('A');
  });

  it('ref pekar på a-elementet med href', () => {
    const ref = createRef<HTMLAnchorElement>();
    inRouter(
      <ButtonLink ref={ref} href="#sa-fungerar-det">
        Se hur det fungerar
      </ButtonLink>,
    );
    expect(ref.current).toBe(screen.getByRole('link'));
    expect(ref.current?.tagName).toBe('A');
  });

  describe('tomma mål', () => {
    let spy: MockInstance<typeof console.error>;
    beforeEach(() => {
      spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    });
    afterEach(() => {
      spy.mockRestore();
    });

    it('to="" kastar', () => {
      expect(() =>
        inRouter(<ButtonLink to="">Testa demon</ButtonLink>),
      ).toThrow(new Error('ButtonLink: to och href får inte vara tomma.'));
    });

    it('href="" kastar', () => {
      expect(() =>
        inRouter(<ButtonLink href="">Se hur det fungerar</ButtonLink>),
      ).toThrow(new Error('ButtonLink: to och href får inte vara tomma.'));
    });
  });
});
