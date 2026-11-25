// @vitest-environment node
//
// Mediefilerna i avsnitt 8 (ARKITEKTUR 8, D90, D101): hero-filerna från 1.12 och
// lokalbilderna med SVG-källorna från 1.14; og-image.jpg kommer i 1.21.
//
// Färgspärren på SVG-källorna använder samma uttryck som logo-colors.test.ts (D101).
// Det spärren inte fångar: färger i andra former än hex (rgb(), hsl(), färgnamn).
import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { parseHex, readColorTokens } from './support/contrast';

const webDir = fileURLToPath(new URL('..', import.meta.url));

function readWebFile(path: string): Buffer {
  return readFileSync(`${webDir}${path}`);
}

const PREMISE_IDS = ['laundry', 'sauna', 'party-room'];
const PREMISE_SIZES: [number, number][] = [
  [480, 320],
  [800, 534],
  [1200, 800],
];
const PREMISE_FORMATS = ['avif', 'webp', 'jpg'];
const PREMISE_FILES = PREMISE_IDS.flatMap((id) =>
  PREMISE_SIZES.flatMap(([w]) =>
    PREMISE_FORMATS.map((ext) => `${id}-${w}.${ext}`),
  ),
);
const PREMISE_JPGS: [string, number, number][] = PREMISE_IDS.flatMap((id) =>
  PREMISE_SIZES.map(([w, h]): [string, number, number] => [
    `${id}-${w}.jpg`,
    w,
    h,
  ]),
);
const HEX_COLOR = /#[0-9a-f]{3,8}\b/gi;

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

  it.each(PREMISE_FILES)(
    'media/premises/%s finns, är högst 153600 byte och har sin filsignatur',
    (name) => {
      const buf = readWebFile(`public/media/premises/${name}`);
      expect(buf.length).toBeLessThanOrEqual(153600);
      if (name.endsWith('.avif')) {
        expect(buf.subarray(4, 12).toString('latin1')).toBe('ftypavif');
      } else if (name.endsWith('.webp')) {
        expect(buf.subarray(0, 4).toString('latin1')).toBe('RIFF');
        expect(buf.subarray(8, 12).toString('latin1')).toBe('WEBP');
      } else {
        expect([...buf.subarray(0, 3)]).toEqual([0xff, 0xd8, 0xff]);
      }
    },
  );

  it.each(PREMISE_JPGS)(
    'media/premises/%s är %ix%i enligt SOF',
    (name, w, h) => {
      expect(
        readJpegSize(readWebFile(`public/media/premises/${name}`)),
      ).toEqual({
        width: w,
        height: h,
      });
    },
  );

  it('public/media/premises har bara de 27 lokalbilderna', () => {
    expect(readdirSync(`${webDir}public/media/premises`).sort()).toEqual(
      [...PREMISE_FILES].sort(),
    );
  });

  it.each(PREMISE_IDS)(
    'media-src/premises/%s.svg är 1200x800 och använder bara färgtokens',
    (id) => {
      const svg = readWebFile(`media-src/premises/${id}.svg`).toString('utf8');
      expect(svg).toContain('width="1200" height="800" viewBox="0 0 1200 800"');
      expect(svg).not.toContain('<text');
      expect(svg).not.toContain('href');
      const tokenValues = [
        ...readColorTokens(
          readWebFile('src/styles/tokens.css').toString('utf8'),
        ).values(),
      ]
        .filter((value) => value.startsWith('#'))
        .map((value) => JSON.stringify(parseHex(value)));
      const hexes = svg.match(HEX_COLOR) ?? [];
      expect(hexes.length).toBeGreaterThan(0);
      for (const hex of hexes) {
        expect(tokenValues, `${hex} i ${id}.svg`).toContain(
          JSON.stringify(parseHex(hex)),
        );
      }
    },
  );
});
