import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import { RouteErrorPage } from './RouteErrorPage';

function renderPage() {
  return render(
    <MemoryRouter initialEntries={['/finns-inte']}>
      <RouteErrorPage />
    </MemoryRouter>,
  );
}

describe('RouteErrorPage', () => {
  it('visar felsidans texter', () => {
    renderPage();
    expect(
      screen.getByRole('heading', {
        level: 1,
        name: 'Sidan kunde inte laddas',
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByText('Kontrollera anslutningen och ladda om sidan.'),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: 'Till startsidan' }),
    ).toHaveAttribute('href', '/');
  });

  it('sätter titeln för felsidan', () => {
    document.title = 'Före';
    renderPage();
    expect(document.title).toBe('Sidan kunde inte laddas | Grannbo');
  });
});
