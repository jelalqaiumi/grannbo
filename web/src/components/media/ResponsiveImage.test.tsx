import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ResponsiveImage } from './ResponsiveImage';

function renderImage() {
  return render(
    <ResponsiveImage
      basePath="/media/premises/laundry"
      widths={[480, 800, 1200]}
      alt="Testbild"
      sizes="50vw"
      width={1200}
      height={800}
      className="w-full"
    />,
  );
}

function sources(container: HTMLElement): HTMLSourceElement[] {
  return [...container.querySelectorAll('source')];
}

describe('ResponsiveImage', () => {
  it('första source är avif med srcset för varje bredd', () => {
    const { container } = renderImage();
    const source = sources(container)[0];
    expect(source.getAttribute('type')).toBe('image/avif');
    expect(source.getAttribute('srcset')).toBe(
      '/media/premises/laundry-480.avif 480w, /media/premises/laundry-800.avif 800w, /media/premises/laundry-1200.avif 1200w',
    );
    expect(source.getAttribute('sizes')).toBe('50vw');
  });

  it('andra source är webp med srcset för varje bredd', () => {
    const { container } = renderImage();
    const source = sources(container)[1];
    expect(source.getAttribute('type')).toBe('image/webp');
    expect(source.getAttribute('srcset')).toBe(
      '/media/premises/laundry-480.webp 480w, /media/premises/laundry-800.webp 800w, /media/premises/laundry-1200.webp 1200w',
    );
    expect(source.getAttribute('sizes')).toBe('50vw');
  });

  it('img har jpg som src och srcset', () => {
    renderImage();
    const img = screen.getByRole('img', { name: 'Testbild' });
    expect(img.getAttribute('src')).toBe('/media/premises/laundry-800.jpg');
    expect(img.getAttribute('srcset')).toBe(
      '/media/premises/laundry-480.jpg 480w, /media/premises/laundry-800.jpg 800w, /media/premises/laundry-1200.jpg 1200w',
    );
  });

  it('img har alt, sizes, width och height', () => {
    renderImage();
    const img = screen.getByRole('img', { name: 'Testbild' });
    expect(img.getAttribute('sizes')).toBe('50vw');
    expect(img.getAttribute('width')).toBe('1200');
    expect(img.getAttribute('height')).toBe('800');
  });

  it('img laddas lat och avkodas asynkront', () => {
    renderImage();
    const img = screen.getByRole('img', { name: 'Testbild' });
    expect(img.getAttribute('loading')).toBe('lazy');
    expect(img.getAttribute('decoding')).toBe('async');
  });

  it('className hamnar på img', () => {
    const { container } = renderImage();
    const img = screen.getByRole('img', { name: 'Testbild' });
    expect((img.getAttribute('class') ?? '').split(' ').sort()).toEqual([
      'w-full',
    ]);
    expect(container.querySelector('picture')?.hasAttribute('class')).toBe(
      false,
    );
  });

  it('utan className har img ingen class', () => {
    render(
      <ResponsiveImage
        basePath="/media/premises/laundry"
        widths={[480, 800, 1200]}
        alt="Testbild"
        sizes="50vw"
        width={1200}
        height={800}
      />,
    );
    expect(
      screen.getByRole('img', { name: 'Testbild' }).hasAttribute('class'),
    ).toBe(false);
  });

  it('två källor och en img i picture i den ordningen', () => {
    const { container } = renderImage();
    const picture = container.querySelector('picture');
    if (picture === null) throw new Error('Ingen picture renderades.');
    expect([...picture.children].map((child) => child.tagName)).toEqual([
      'SOURCE',
      'SOURCE',
      'IMG',
    ]);
  });
});
