// Skapar lokalbilderna från SVG-källorna i media-src/premises (ARKITEKTUR avsnitt 8,
// "Platshållarna, skriptet" och "Platshållarna i 1.14", D101). Körs med
// `npm run media:placeholders` (K22). Rastrerar med Playwright och kodar med
// ffmpeg från ffmpeg-static. Skriptet skriver bara sökvägar relativt web/public.
import { spawnSync } from 'node:child_process';
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  statSync,
} from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';
import ffmpegPath from 'ffmpeg-static';

const LIMIT = 153600;
const IDS = ['laundry', 'sauna', 'party-room'];
const SIZES = [
  [480, 320],
  [800, 534],
  [1200, 800],
];
const BASE_ARGS = ['-hide_banner', '-loglevel', 'error', '-nostdin', '-y'];
const FORMATS = [
  {
    ext: 'avif',
    label: 'crf',
    levels: [30, 38, 46],
    args: (c) => [
      '-c:v',
      'libaom-av1',
      '-pix_fmt',
      'yuv420p',
      '-b:v',
      '0',
      '-cpu-used',
      '6',
      '-crf',
      String(c),
    ],
  },
  {
    ext: 'webp',
    label: 'q',
    levels: [80, 70, 60],
    args: (q) => [
      '-c:v',
      'libwebp',
      '-compression_level',
      '6',
      '-quality',
      String(q),
    ],
  },
  {
    ext: 'jpg',
    label: 'q',
    levels: [3, 5, 8],
    args: (q) => ['-c:v', 'mjpeg', '-pix_fmt', 'yuvj420p', '-q:v', String(q)],
  },
];

const webDir = fileURLToPath(new URL('../../', import.meta.url));
const rootDir = fileURLToPath(new URL('../../../', import.meta.url));
const publicDir = resolve(webDir, 'public');

function fail(message) {
  process.stderr.write(`${message}\n`);
  process.exit(1);
}

// Fel efter att den tillfälliga katalogen skapats kastas, så att finally hinner städa.
class Failure extends Error {}

// Först kontrolleras indatan, innan något skrivs.
const sources = IDS.map((id) => {
  const path = resolve(webDir, 'media-src', 'premises', `${id}.svg`);
  if (!existsSync(path)) {
    fail(`Hittar ingen källa: media-src/premises/${id}.svg.`);
  }
  return { id, svg: readFileSync(path, 'utf8') };
});

function encode(input, file, w, h, format) {
  const output = resolve(publicDir, file);
  for (const level of format.levels) {
    const result = spawnSync(
      ffmpegPath,
      [
        ...BASE_ARGS,
        '-i',
        input,
        '-vf',
        `scale=${w}:${h}:flags=lanczos`,
        '-map_metadata',
        '-1',
        '-frames:v',
        '1',
        ...format.args(level),
        relative(webDir, output),
      ],
      { cwd: webDir, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 },
    );
    const code = result.status ?? result.signal;
    if (code !== 0) {
      throw new Failure(
        `ffmpeg gav ${code} för ${file}.\n${result.stderr ?? ''}`,
      );
    }
    const bytes = statSync(output).size;
    if (bytes <= LIMIT) return { level, bytes };
  }
  throw new Failure(`${file} blev större än 153600 byte på alla nivåer.`);
}

const scratchMedia = resolve(rootDir, '.scratch', 'media');
mkdirSync(scratchMedia, { recursive: true });
const pngDir = mkdtempSync(join(scratchMedia, 'placeholders-'));
let browser;
let failure = null;
try {
  // Alla tre rastreras innan någon kodning börjar.
  const pngs = new Map();
  try {
    browser = await chromium.launch({ channel: 'chrome' });
    const page = await browser.newPage({
      viewport: { width: 1200, height: 800 },
      deviceScaleFactor: 1,
    });
    for (const { id, svg } of sources) {
      const png = join(pngDir, `${id}.png`);
      await page.setContent(
        '<!doctype html><html><body style="margin:0">' + svg + '</body></html>',
      );
      await page.screenshot({
        path: png,
        type: 'png',
        clip: { x: 0, y: 0, width: 1200, height: 800 },
      });
      pngs.set(id, png);
    }
  } catch (error) {
    throw new Failure(
      `Playwright kunde inte rastrera bilderna: ${error.message}`,
    );
  }

  mkdirSync(resolve(publicDir, 'media', 'premises'), { recursive: true });
  for (const id of IDS) {
    const input = relative(webDir, pngs.get(id));
    for (const [w, h] of SIZES) {
      for (const format of FORMATS) {
        const file = `media/premises/${id}-${w}.${format.ext}`;
        const { level, bytes } = encode(input, file, w, h, format);
        console.log(`${file} ${bytes} ${format.label}=${level}`);
      }
    }
  }
} catch (error) {
  if (!(error instanceof Failure)) throw error;
  failure = error.message;
} finally {
  if (browser) await browser.close();
  rmSync(pngDir, { recursive: true, force: true });
}
if (failure !== null) fail(failure);
