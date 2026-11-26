import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { IllustrationFigure } from './IllustrationFigure';

function renderFigure() {
  return render(
    <IllustrationFigure
      badge="Märke"
      label="Etikett"
      caption="Bildtext"
      surfaceClassName="yta-a yta-b"
    >
      <p>Innehåll</p>
    </IllustrationFigure>,
  );
}

function classSet(element: Element | null): string[] {
  if (element === null) throw new Error('Inget element.');
  return (element.getAttribute('class') ?? '').split(' ').sort();
}

function sorted(list: string[]): string[] {
  return [...list].sort();
}

function figure(container: HTMLElement): Element {
  const root = container.firstElementChild;
  if (root === null) throw new Error('Inget renderades.');
  return root;
}

function badge(container: HTMLElement): Element {
  const first = figure(container).firstElementChild;
  if (first === null) throw new Error('Figuren är tom.');
  return first;
}

describe('IllustrationFigure', () => {
  it('figuren har Badge först, ytan och bildtexten sist', () => {
    const { container } = renderFigure();
    const root = figure(container);
    expect(root.tagName).toBe('FIGURE');
    expect(Array.from(root.children, (child) => child.tagName)).toEqual([
      'SPAN',
      'DIV',
      'FIGCAPTION',
    ]);
    expect(root.children[1].getAttribute('role')).toBe('img');
  });

  it('ytan har role img och aria-label', () => {
    renderFigure();
    expect(screen.getByRole('img', { name: 'Etikett' })).toBeInTheDocument();
  });

  it('ytan får surfaceClassName', () => {
    renderFigure();
    expect(classSet(screen.getByRole('img', { name: 'Etikett' }))).toEqual([
      'yta-a',
      'yta-b',
    ]);
  });

  it('innehållet i ytan är dolt för skärmläsare', () => {
    renderFigure();
    const surface = screen.getByRole('img', { name: 'Etikett' });
    expect(surface.children).toHaveLength(1);
    const wrapper = surface.children[0];
    expect(wrapper.getAttribute('aria-hidden')).toBe('true');
    expect(wrapper.innerHTML).toBe('<p>Innehåll</p>');
  });

  it('Badge är dold för skärmläsare', () => {
    const { container } = renderFigure();
    expect(badge(container).getAttribute('aria-hidden')).toBe('true');
  });

  it('visar texterna', () => {
    const { container } = renderFigure();
    expect(badge(container).textContent).toBe('Märke');
    expect(container.querySelector('figcaption')?.textContent).toBe('Bildtext');
  });

  it('figuren har sina klasser', () => {
    const { container } = renderFigure();
    expect(classSet(figure(container))).toEqual([
      'flex',
      'flex-col',
      'gap-3',
      'items-start',
    ]);
  });

  it('bildtexten har sina klasser', () => {
    const { container } = renderFigure();
    expect(classSet(container.querySelector('figcaption'))).toEqual([
      'text-neutral-600',
      'text-sm',
    ]);
  });

  it('Badge har sina klasser', () => {
    const { container } = renderFigure();
    expect(classSet(badge(container))).toEqual(
      sorted([
        'inline-block',
        'rounded-sm',
        'px-2',
        'py-0.5',
        'text-sm',
        'font-medium',
        'bg-primary-100',
        'text-primary-900',
      ]),
    );
  });
});
