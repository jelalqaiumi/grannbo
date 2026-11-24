// @vitest-environment node
//
// Mediefilerna i avsnitt 8 (ARKITEKTUR 8, D90). I 1.12 bara hero-filerna;
// lokalbilderna kommer i 1.14 och og-image.jpg i 1.21.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const webDir = fileURLToPath(new URL('..', import.meta.url));

function readWebFile(path: string): Buffer {
  return readFileSync(`${webDir}${path}`);
}

function readJpegSize(buf: Buffer): { width: number; height: number } {
  let offset = 2;
  while (offset + 2 <= buf.length) {
    const marker = buf.readUInt16BE(offset);
    if (marker === 0xffd9 || offset + 4 > buf.length) break;
    if (marker >= 0xffc0 && marker <= 0xffc3) {
      return {
        height: buf.readUInt16BE(offset + 5),
        width: buf.readUInt16BE(offset + 7),
      };
    }
    offset += 2 + buf.readUInt16BE(offset + 2);
  }
  throw new Error('Ingen SOF-markör i JPEG-filen.');
}

describe('media-files', () => {
  it('hero-drone.webm finns, är högst 5242880 byte och börjar med 1A 45 DF A3', () => {
    const buf = readWebFile('public/media/hero-drone.webm');
    expect(buf.length).toBeLessThanOrEqual(5242880);
    expect([...buf.subarray(0, 4)]).toEqual([0x1a, 0x45, 0xdf, 0xa3]);
  });

  it('hero-drone.mp4 finns, är högst 5242880 byte och har ftyp på byte 4-7', () => {
    const buf = readWebFile('public/media/hero-drone.mp4');
    expect(buf.length).toBeLessThanOrEqual(5242880);
    expect(buf.subarray(4, 8).toString('latin1')).toBe('ftyp');
  });

  it('hero-poster.jpg finns, är högst 204800 byte och börjar med FF D8 FF', () => {
    const buf = readWebFile('public/media/hero-poster.jpg');
    expect(buf.length).toBeLessThanOrEqual(204800);
    expect([...buf.subarray(0, 3)]).toEqual([0xff, 0xd8, 0xff]);
  });

  it('hero-poster.jpg är 1920x1080 enligt SOF', () => {
    expect(readJpegSize(readWebFile('public/media/hero-poster.jpg'))).toEqual({
      width: 1920,
      height: 1080,
    });
  });

  it('readJpegSize kastar för en fil utan SOF', () => {
    expect(() => readJpegSize(Buffer.from([0xff, 0xd8, 0xff, 0xd9]))).toThrow(
      new Error('Ingen SOF-markör i JPEG-filen.'),
    );
  });

  it('index.html förladdar postern', () => {
    expect(
      readWebFile('index.html').toString('utf8').replace(/\s+/g, ' '),
    ).toContain(
      '<link rel="preload" as="image" href="/media/hero-poster.jpg" fetchpriority="high" />',
    );
  });
});
