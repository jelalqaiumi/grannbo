import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  restoreConnection,
  stubConnection,
  stubMatchMedia,
} from '../../../test/stubMatchMedia';
import { Hero } from './Hero';

const TITLE = 'Boka föreningens lokaler utan krångel';
const LEAD =
  'Grannbo låter boende i bostadsrättsföreningen boka tvättstuga, bastu och festlokal, med föreningens egna regler inbyggda.';
const BUTTON_BASE = [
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
const ACCENT_LG = [
  ...BUTTON_BASE,
  'bg-accent-500',
  'text-primary-900',
  'outline-white',
  'not-disabled:hover:bg-white',
  'h-12',
  'px-6',
  'text-lg',
];
const INVERSE = [
  'border-2',
  'border-white',
  'bg-transparent',
  'text-white',
  'outline-white',
  'not-disabled:hover:bg-white',
  'not-disabled:hover:text-primary-900',
];
const INVERSE_LG = [...BUTTON_BASE, ...INVERSE, 'h-12', 'px-6', 'text-lg'];
const INVERSE_SM_PAUSE = [
  ...BUTTON_BASE,
  ...INVERSE,
  'h-9',
  'px-3',
  'text-sm',
  'absolute',
  'right-4',
  'bottom-4',
  'md:right-8',
  'md:bottom-8',
];
const MEDIA = [
  'absolute',
  'inset-0',
  '-z-10',
  'h-full',
  'w-full',
  'object-cover',
];

function classSet(element: Element): string[] {
  return (element.getAttribute('class') ?? '').split(' ').sort();
}

function sorted(list: string[]): string[] {
  return [...list].sort();
}

function renderHero() {
  return render(
    <MemoryRouter initialEntries={['/']}>
      <Hero />
    </MemoryRouter>,
  );
}

function videoOf(container: HTMLElement): HTMLVideoElement {
  const video = container.querySelector('video');
  if (video === null) throw new Error('Ingen video renderades.');
  return video;
}

function imgOf(container: HTMLElement): HTMLImageElement {
  const img = container.querySelector('img');
  if (img === null) throw new Error('Ingen img renderades.');
  return img;
}

function pauseButton(): HTMLElement {
  return screen.getByRole('button', {
    name: /^(Pausa bakgrundsvideon|Spela upp bakgrundsvideon)$/,
  });
}

describe('Hero', () => {
  beforeEach(() => {
    stubMatchMedia(false);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    restoreConnection();
    vi.restoreAllMocks();
  });

  it('rubriken är h1 med texten i 7.1', () => {
    renderHero();
    expect(
      screen.getByRole('heading', { level: 1, name: TITLE }),
    ).toBeInTheDocument();
  });

  it('undertexten har texten i 7.1', () => {
    renderHero();
    expect(screen.getByText(LEAD).tagName).toBe('P');
  });

  it('sektionen heter som rubriken', () => {
    renderHero();
    expect(
      screen.getByRole('region', {
        name: 'Boka föreningens lokaler utan krångel',
      }).tagName,
    ).toBe('SECTION');
  });

  it('Testa demon går till /demo', () => {
    renderHero();
    expect(screen.getByRole('link', { name: 'Testa demon' })).toHaveAttribute(
      'href',
      '/demo',
    );
  });

  it('Se hur det fungerar pekar på #sa-fungerar-det', () => {
    renderHero();
    expect(
      screen.getByRole('link', { name: 'Se hur det fungerar' }),
    ).toHaveAttribute('href', '#sa-fungerar-det');
  });

  it('knapparna har sina klasser', () => {
    renderHero();
    expect(classSet(screen.getByRole('link', { name: 'Testa demon' }))).toEqual(
      sorted(ACCENT_LG),
    );
    expect(
      classSet(screen.getByRole('link', { name: 'Se hur det fungerar' })),
    ).toEqual(sorted(INVERSE_LG));
  });

  it('läge video renderar video med källorna', () => {
    const { container } = renderHero();
    expect(container.querySelectorAll('video')).toHaveLength(1);
    const sources = [...videoOf(container).querySelectorAll('source')];
    expect(
      sources.map((s) => [s.getAttribute('src'), s.getAttribute('type')]),
    ).toEqual([
      ['/media/hero-drone.webm', 'video/webm'],
      ['/media/hero-drone.mp4', 'video/mp4'],
    ]);
  });

  it('videon har sina attribut', () => {
    const { container } = renderHero();
    const video = videoOf(container);
    expect(video).toHaveAttribute('autoplay');
    expect(video).toHaveAttribute('loop');
    expect(video).toHaveAttribute('playsinline');
    expect(video).toHaveAttribute('preload', 'auto');
    expect(video).toHaveAttribute('poster', '/media/hero-poster.jpg');
  });

  it('videon är tyst', () => {
    const { container } = renderHero();
    expect(videoOf(container).muted).toBe(true);
  });

  it('videon är dold för skärmläsare och tangentbord', () => {
    const { container } = renderHero();
    const video = videoOf(container);
    expect(video).toHaveAttribute('aria-hidden', 'true');
    expect(video).toHaveAttribute('tabindex', '-1');
  });

  it('läge poster renderar ingen video', () => {
    stubMatchMedia(true);
    const { container } = renderHero();
    expect(container.querySelector('video')).toBeNull();
    expect(container.querySelectorAll('img')).toHaveLength(1);
  });

  it('postern har sina attribut', () => {
    stubMatchMedia(true);
    const { container } = renderHero();
    const img = imgOf(container);
    expect(img).toHaveAttribute('src', '/media/hero-poster.jpg');
    expect(img).toHaveAttribute('alt', '');
    expect(img).toHaveAttribute('width', '1920');
    expect(img).toHaveAttribute('height', '1080');
    expect(img).toHaveAttribute('fetchpriority', 'high');
  });

  it('långsam anslutning ger postern', () => {
    stubConnection({ effectiveType: '2g' });
    const { container } = renderHero();
    expect(container.querySelector('video')).toBeNull();
    expect(imgOf(container)).toHaveAttribute('src', '/media/hero-poster.jpg');
  });

  it('inget element i heron har loading', () => {
    const video = renderHero();
    expect(video.container.querySelector('video')).not.toBeNull();
    expect(video.container.querySelector('[loading]')).toBeNull();
    video.unmount();
    stubMatchMedia(true);
    const poster = renderHero();
    expect(poster.container.querySelector('img')).not.toBeNull();
    expect(poster.container.querySelector('[loading]')).toBeNull();
  });

  it('pausknappen finns i läge video', () => {
    renderHero();
    expect(pauseButton()).toBeInTheDocument();
  });

  it('läge poster har ingen pausknapp', () => {
    stubMatchMedia(true);
    renderHero();
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('pausknappen visar Spela upp tills videon spelar', () => {
    renderHero();
    expect(pauseButton()).toHaveAccessibleName('Spela upp bakgrundsvideon');
  });

  it('pausknappen pausar och byter text', () => {
    const pause = vi
      .spyOn(HTMLMediaElement.prototype, 'pause')
      .mockImplementation(() => undefined);
    const { container } = renderHero();
    const video = videoOf(container);
    fireEvent.play(video);
    expect(pauseButton()).toHaveAccessibleName('Pausa bakgrundsvideon');
    fireEvent.click(pauseButton());
    expect(pause).toHaveBeenCalledTimes(1);
    fireEvent.pause(video);
    expect(pauseButton()).toHaveAccessibleName('Spela upp bakgrundsvideon');
  });

  it('Spela upp startar videon', () => {
    const play = vi
      .spyOn(HTMLMediaElement.prototype, 'play')
      .mockResolvedValue(undefined);
    const pause = vi
      .spyOn(HTMLMediaElement.prototype, 'pause')
      .mockImplementation(() => undefined);
    renderHero();
    fireEvent.click(pauseButton());
    expect(play).toHaveBeenCalledTimes(1);
    expect(pause).not.toHaveBeenCalled();
  });

  it('om play avvisas fångas felet', () => {
    const rejected = Promise.reject(new Error('NotAllowedError'));
    const caught = vi.spyOn(rejected, 'catch');
    vi.spyOn(HTMLMediaElement.prototype, 'play').mockReturnValue(rejected);
    renderHero();
    fireEvent.click(pauseButton());
    expect(caught).toHaveBeenCalledTimes(1);
    expect(pauseButton()).toHaveAccessibleName('Spela upp bakgrundsvideon');
  });

  it('ikonen följer läget', () => {
    const { container } = renderHero();
    expect(pauseButton().querySelector('path')).toHaveAttribute(
      'd',
      'M7 5l12 7-12 7z',
    );
    fireEvent.play(videoOf(container));
    expect(pauseButton().querySelector('path')).toHaveAttribute(
      'd',
      'M8 5v14M16 5v14',
    );
  });

  it('sektionen har sina klasser', () => {
    renderHero();
    expect(classSet(screen.getByRole('region', { name: TITLE }))).toEqual([
      'bg-primary-900',
      'flex',
      'isolate',
      'items-end',
      'min-h-svh',
      'overflow-hidden',
      'relative',
    ]);
  });

  it('mediet har sina klasser', () => {
    const video = renderHero();
    expect(classSet(videoOf(video.container))).toEqual(sorted(MEDIA));
    video.unmount();
    stubMatchMedia(true);
    const poster = renderHero();
    expect(classSet(imgOf(poster.container))).toEqual(sorted(MEDIA));
  });

  it('gradienten har sina klasser', () => {
    const { container } = renderHero();
    const gradient = videoOf(container).nextElementSibling;
    if (gradient === null) throw new Error('Ingen gradient renderades.');
    expect(classSet(gradient)).toEqual([
      '-z-10',
      'absolute',
      'bg-linear-to-b',
      'from-overlay',
      'inset-0',
      'to-overlay-strong',
    ]);
  });

  it('gradienten har aria-hidden', () => {
    const { container } = renderHero();
    expect(videoOf(container).nextElementSibling).toHaveAttribute(
      'aria-hidden',
      'true',
    );
  });

  it('innehållet har sina klasser', () => {
    renderHero();
    const content = screen.getByRole('heading', { level: 1 }).parentElement;
    if (content === null) throw new Error('Rubriken saknar förälder.');
    expect(classSet(content)).toEqual([
      'max-w-content',
      'md:px-8',
      'mx-auto',
      'pb-24',
      'pt-32',
      'px-4',
      'w-full',
    ]);
  });

  it('rubriken har sina klasser', () => {
    renderHero();
    expect(classSet(screen.getByRole('heading', { level: 1 }))).toEqual([
      'font-heading',
      'font-semibold',
      'max-w-3xl',
      'md:text-6xl',
      'text-4xl',
      'text-white',
    ]);
  });

  it('undertexten har sina klasser', () => {
    renderHero();
    expect(classSet(screen.getByText(LEAD))).toEqual([
      'max-w-2xl',
      'md:text-xl',
      'mt-6',
      'text-lg',
      'text-white',
    ]);
  });

  it('knappraden har sina klasser', () => {
    renderHero();
    const row = screen.getByRole('link', { name: 'Testa demon' }).parentElement;
    if (row === null) throw new Error('Länken saknar förälder.');
    expect(
      screen.getByRole('link', { name: 'Se hur det fungerar' }).parentElement,
    ).toBe(row);
    expect(classSet(row)).toEqual(['flex', 'flex-wrap', 'gap-4', 'mt-10']);
  });

  it('pausknappen har sina klasser', () => {
    renderHero();
    expect(classSet(pauseButton())).toEqual(sorted(INVERSE_SM_PAUSE));
  });
});
