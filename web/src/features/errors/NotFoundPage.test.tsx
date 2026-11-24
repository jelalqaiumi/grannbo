import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import { NotFoundPage } from './NotFoundPage';

function renderPage() {
  return render(
    <MemoryRouter initialEntries={['/finns-inte']}>
      <NotFoundPage />
    </MemoryRouter>,
  );
}

describe('NotFoundPage', () => {
  it('visar 404-sidans texter', () => {
    renderPage();
    expect(
      screen.getByRole('heading', { level: 1, name: 'Sidan finns inte' }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        'Adressen kan vara felstavad, eller så har sidan flyttats.',
      ),
    ).toBeInTheDocument();
  });

  it('sätter titeln för 404-sidan', () => {
    document.title = 'Före';
    renderPage();
    expect(document.title).toBe('Sidan finns inte | Grannbo');
  });
});
