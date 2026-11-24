import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import { MessagePage } from './MessagePage';

const DOCUMENT_TITLE = 'Fliktitel | Prov';
const TITLE = 'Rubriken på sidan';
const DESCRIPTION = 'Beskrivningen under rubriken.';

function renderPage() {
  return render(
    <MemoryRouter initialEntries={['/demo']}>
      <MessagePage
        documentTitle={DOCUMENT_TITLE}
        title={TITLE}
        description={DESCRIPTION}
      />
    </MemoryRouter>,
  );
}

function classSet(element: Element): string[] {
  return (element.getAttribute('class') ?? '').split(' ').sort();
}

describe('MessagePage', () => {
  it('visar rubrik, beskrivning och länken Till startsidan', () => {
    renderPage();
    expect(screen.getByRole('heading', { name: TITLE })).toBeInTheDocument();
    expect(screen.getByText(DESCRIPTION)).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: 'Till startsidan' }),
    ).toBeInTheDocument();
  });

  it('rubriken är h1', () => {
    renderPage();
    expect(screen.getByRole('heading', { name: TITLE }).tagName).toBe('H1');
  });

  it('länken Till startsidan går till /', () => {
    renderPage();
    expect(
      screen
        .getByRole('link', { name: 'Till startsidan' })
        .getAttribute('href'),
    ).toBe('/');
  });

  it('main har id innehall', () => {
    renderPage();
    expect(screen.getByRole('main').id).toBe('innehall');
  });

  it('main har sina klasser', () => {
    renderPage();
    expect(classSet(screen.getByRole('main'))).toEqual([
      'max-w-3xl',
      'mx-auto',
      'px-4',
    ]);
  });

  it('sätter sidans titel', () => {
    document.title = 'Före';
    renderPage();
    expect(document.title).toBe(DOCUMENT_TITLE);
  });

  it('headern har tone onLight', () => {
    renderPage();
    expect(screen.getByRole('banner')).toHaveClass('bg-neutral-50');
  });
});
