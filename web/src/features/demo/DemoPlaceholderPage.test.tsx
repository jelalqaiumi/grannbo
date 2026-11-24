import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import { DemoPlaceholderPage } from './DemoPlaceholderPage';

function renderPage() {
  return render(
    <MemoryRouter initialEntries={['/demo']}>
      <DemoPlaceholderPage />
    </MemoryRouter>,
  );
}

describe('DemoPlaceholderPage', () => {
  it('visar demosidans texter', () => {
    renderPage();
    expect(
      screen.getByRole('heading', { level: 1, name: 'Demon är inte öppen än' }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        'Här kommer du att kunna logga in som boende eller styrelse i den fiktiva föreningen Brf Solgläntan.',
      ),
    ).toBeInTheDocument();
  });

  it('sätter titeln för demosidan', () => {
    document.title = 'Före';
    renderPage();
    expect(document.title).toBe('Demo | Grannbo');
  });
});
