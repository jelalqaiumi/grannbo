import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { Faq } from './Faq';

const QUESTIONS = [
  'Vad är Grannbo?',
  'Hur loggar jag in?',
  'När kan jag boka nästa veckas pass i tvättstugan och bastun?',
  'Kan två boende boka samma pass?',
  'Gäller kvoterna per person?',
  'Hur bokar jag festlokalen?',
  'Kan styrelsen ändra reglerna?',
  'Kostar det något?',
  'Finns det en app?',
];

const ANSWERS = [
  'Grannbo är ett bokningssystem där boende i en bostadsrättsförening bokar gemensamma lokaler: tvättstuga, bastu och festlokal. Det är ett portfolioprojekt, och demoföreningen Brf Solgläntan är fiktiv.',
  'Med BankID. Inloggningen öppnar i en senare version av Grannbo, och då kan den som vill prova utan BankID logga in som boende eller som styrelse i demoföreningen.',
  'Tvättstuga och bastu bokas en vecka i taget, måndag till söndag. Bokningen för nästa vecka öppnar på söndagen innan veckan börjar, i demoföreningen söndag kl. 00:00. Styrelsen kan ändra veckodag och klockslag.',
  'Nej. Ett pass kan bara bokas en gång. Försöker två boka samma pass samtidigt lyckas bara den ena bokningen.',
  'Nej, kvoter och regler gäller per lägenhet. I demoföreningen får varje lägenhet till exempel boka högst 2 tvättpass per vecka.',
  'Festlokalen bokas högst 3 månader och minst 7 dagar i förväg, och styrelsen behöver godkänna bokningen. Avbokning går senast 14 dagar innan.',
  'Ja. Styrelsen ställer in reglerna per lokal i adminpanelen, till exempel kvoter, bokningsfönster och avbokningstid.',
  'Grannbo är ett portfolioprojekt. Prisplanen på sidan är ett exempel för en fiktiv produkt, och det går inte att betala för något.',
  'Ja, en mobilapp för boende med bokning, avbokning och push-notiser, till exempel en påminnelse 30 min innan passet.',
];

function classSet(element: Element | null): string[] {
  if (element === null) throw new Error('Inget element.');
  return (element.getAttribute('class') ?? '').split(' ').sort();
}

function sorted(list: string[]): string[] {
  return [...list].sort();
}

function region(): HTMLElement {
  return screen.getByRole('region', { name: 'Vanliga frågor' });
}

function questionButtons(): HTMLElement[] {
  return within(region()).getAllByRole('button');
}

function panelOf(button: HTMLElement): HTMLElement {
  const panel = document.getElementById(
    button.getAttribute('aria-controls') ?? '',
  );
  if (panel === null) throw new Error('Ingen panel.');
  return panel;
}

describe('Faq', () => {
  it('rubriken är h2 Vanliga frågor', () => {
    render(<Faq />);
    expect(
      screen.getByRole('heading', { level: 2, name: 'Vanliga frågor' }),
    ).toBeInTheDocument();
  });

  it('sektionen heter som rubriken', () => {
    render(<Faq />);
    expect(region()).toBeInTheDocument();
  });

  it('frågorna är h3 i tabellens ordning', () => {
    render(<Faq />);
    expect(
      screen
        .getAllByRole('heading', { level: 3 })
        .map((heading) => heading.textContent),
    ).toEqual(QUESTIONS);
  });

  it('varje fråga är en knapp i sin rubrik', () => {
    render(<Faq />);
    expect(
      screen
        .getAllByRole('heading', { level: 3 })
        .map((heading) => [
          heading.children.length,
          heading.children[0]?.tagName,
          heading.children[0]?.textContent,
        ]),
    ).toEqual(QUESTIONS.map((question) => [1, 'BUTTON', question]));
  });

  it('alla frågor är stängda från början', () => {
    render(<Faq />);
    expect(
      questionButtons().map((button) => button.getAttribute('aria-expanded')),
    ).toEqual([
      'false',
      'false',
      'false',
      'false',
      'false',
      'false',
      'false',
      'false',
      'false',
    ]);
    for (const answer of ANSWERS) {
      expect(screen.getByText(answer)).not.toBeVisible();
    }
  });

  it('svaren i tabellens ordning', () => {
    render(<Faq />);
    expect(
      questionButtons().map((button) => {
        const panel = panelOf(button);
        return [
          panel.children.length,
          panel.children[0]?.tagName,
          panel.textContent,
        ];
      }),
    ).toEqual(ANSWERS.map((answer) => [1, 'P', answer]));
  });

  it('klick på Hur loggar jag in? visar svaret', async () => {
    const user = userEvent.setup();
    render(<Faq />);
    await user.click(
      screen.getByRole('button', { name: 'Hur loggar jag in?' }),
    );
    expect(
      questionButtons().map((button) => button.getAttribute('aria-expanded')),
    ).toEqual([
      'false',
      'true',
      'false',
      'false',
      'false',
      'false',
      'false',
      'false',
      'false',
    ]);
    expect(
      screen.getByText(
        'Med BankID. Inloggningen öppnar i en senare version av Grannbo, och då kan den som vill prova utan BankID logga in som boende eller som styrelse i demoföreningen.',
      ),
    ).toBeVisible();
  });

  it('sektionen har inga länkar och bara frågornas knappar', () => {
    render(<Faq />);
    expect(region().querySelectorAll('a')).toHaveLength(0);
    expect(
      Array.from(
        region().querySelectorAll('button'),
        (button) => button.textContent,
      ),
    ).toEqual(QUESTIONS);
  });

  it('ingen form och ingen input i sektionen', () => {
    render(<Faq />);
    expect(region().querySelectorAll('form')).toHaveLength(0);
    expect(region().querySelectorAll('input')).toHaveLength(0);
  });

  it('sektionen har sina klasser', () => {
    render(<Faq />);
    expect(classSet(region())).toEqual(
      sorted([
        'mx-auto',
        'max-w-content',
        'px-4',
        'py-16',
        'md:px-8',
        'md:py-24',
      ]),
    );
  });

  it('rubriken har sina klasser', () => {
    render(<Faq />);
    expect(classSet(screen.getByRole('heading', { level: 2 }))).toEqual(
      sorted([
        'font-heading',
        'text-3xl',
        'font-semibold',
        'text-primary-900',
        'md:text-4xl',
      ]),
    );
  });

  it('listan har sina klasser', () => {
    render(<Faq />);
    expect(
      classSet(screen.getByRole('heading', { level: 2 }).nextElementSibling),
    ).toEqual(sorted(['mt-10']));
  });

  it('svaren har sina klasser', () => {
    render(<Faq />);
    expect(questionButtons()).toHaveLength(9);
    for (const button of questionButtons()) {
      expect(classSet(panelOf(button).children[0] ?? null)).toEqual(
        sorted(['text-neutral-600']),
      );
    }
  });
});
