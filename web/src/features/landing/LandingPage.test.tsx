import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import { LandingPage } from './LandingPage';

function renderPage() {
  return render(
    <MemoryRouter initialEntries={['/']}>
      <LandingPage />
    </MemoryRouter>,
  );
}

function classSet(element: Element): string[] {
  return (element.getAttribute('class') ?? '').split(' ').sort();
}

describe('LandingPage', () => {
  it('visar headern och en h1 Grannbo', () => {
    renderPage();
    expect(screen.getByRole('banner')).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 1, name: 'Grannbo' }),
    ).toBeInTheDocument();
  });

  it('har exakt en h1', () => {
    renderPage();
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
  });

  it('main har id innehall', () => {
    renderPage();
    expect(screen.getByRole('main').id).toBe('innehall');
  });

  it('rubriken har sina klasser', () => {
    renderPage();
    expect(
      classSet(screen.getByRole('heading', { level: 1, name: 'Grannbo' })),
    ).toEqual([
      'font-heading',
      'font-semibold',
      'px-4',
      'py-16',
      'text-4xl',
      'text-center',
    ]);
  });

  it('sätter sidans titel', () => {
    document.title = 'Före';
    renderPage();
    expect(document.title).toBe(
      'Grannbo: boka tvättstuga, bastu och festlokal',
    );
  });

  it('headern har tone onLight', () => {
    renderPage();
    expect(screen.getByRole('banner')).toHaveClass('bg-neutral-50');
  });
});
