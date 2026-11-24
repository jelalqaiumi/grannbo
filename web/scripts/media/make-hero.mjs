// Konverterar användarens video till hero-filerna (ARKITEKTUR avsnitt 8,
// "Hero-videon, skriptet", A16, D81, D90). Körs med `npm run media:hero` (K31)
// och HERO_SOURCE satt till originalfilen. Sökvägen i HERO_SOURCE skrivs
// aldrig ut; skriptet skriver bara sökvägar relativt web/public.
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, statSync } from 'node:fs';
import { relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import ffmpegPath from 'ffmpeg-static';

const SOURCE_BYTES = 157842483;
const VIDEO_LIMIT = 5242880;
const POSTER_LIMIT = 204800;
const FILTER =
  '[0:v]fps=30,scale=1920:1080:flags=lanczos,format=yuv420p,split=3[s0][s1][s2];[s0]trim=start=15:end=16,setpts=PTS-STARTPTS[tail];[s1]trim=start=0:end=1,setpts=PTS-STARTPTS[head];[s2]trim=start=1:end=15,setpts=PTS-STARTPTS[main];[tail][head]xfade=transition=fade:duration=1:offset=0[blend];[blend][main]concat=n=2:v=1:a=0[out]';
const BASE_ARGS = ['-hide_banner', '-loglevel', 'error', '-nostdin', '-y'];

const webDir = fileURLToPath(new URL('../../', import.meta.url));
const publicDir = resolve(webDir, 'public');

function fail(message) {
  process.stderr.write(`${message}\n`);
  process.exit(1);
}

function runFfmpeg(args, file) {
  const result = spawnSync(ffmpegPath, [...BASE_ARGS, ...args], {
    cwd: webDir,
    encoding: 'utf8',
    maxBuffer: 64 * 1024 * 1024,
  });
  const code = result.status ?? result.signal;
  if (code !== 0) {
    fail(`ffmpeg gav ${code} för ${file}.\n${result.stderr ?? ''}`);
  }
}

// Kodar på nivåerna i ordning tills filen klarar gränsen; ger nivån och storleken.
function encodeWithinLimit(file, limit, levels, argsFor) {
  const output = resolve(publicDir, file);
  for (const level of levels) {
    runFfmpeg(argsFor(level, relative(webDir, output)), file);
    const bytes = statSync(output).size;
    if (bytes <= limit) return { level, bytes };
  }
  return fail(`${file} blev större än ${limit} byte på alla nivåer.`);
}

const source = process.env.HERO_SOURCE ?? '';
if (source === '') fail('Sätt HERO_SOURCE till sökvägen till hero-videon.');
const sourcePath = resolve(source);
if (!existsSync(sourcePath) || !statSync(sourcePath).isFile()) {
  fail('Hittar ingen fil i HERO_SOURCE.');
}
const sourceBytes = statSync(sourcePath).size;
if (sourceBytes !== SOURCE_BYTES) {
  fail(`Filen i HERO_SOURCE har ${sourceBytes} byte, väntat 157842483.`);
}

mkdirSync(resolve(publicDir, 'media'), { recursive: true });
// Relativ sökväg till källan, så att ffmpegs eventuella felrader inte innehåller användarkatalogen.
const input = relative(webDir, sourcePath);
const videoInput = [
  '-t',
  '16',
  '-i',
  input,
  '-filter_complex',
  FILTER,
  '-map',
  '[out]',
  '-an',
  '-map_metadata',
  '-1',
];

const webm = encodeWithinLimit(
  'media/hero-drone.webm',
  VIDEO_LIMIT,
  [36, 40, 44],
  (crf, out) => [
    ...videoInput,
    '-c:v',
    'libvpx-vp9',
    '-pix_fmt',
    'yuv420p',
    '-b:v',
    '0',
    '-crf',
    String(crf),
    '-row-mt',
    '1',
    '-deadline',
    'good',
    '-cpu-used',
    '2',
    out,
  ],
);
console.log(`media/hero-drone.webm ${webm.bytes} crf=${webm.level}`);

const mp4 = encodeWithinLimit(
  'media/hero-drone.mp4',
  VIDEO_LIMIT,
  [26, 29, 32],
  (crf, out) => [
    ...videoInput,
    '-c:v',
    'libx264',
    '-preset',
    'slow',
    '-profile:v',
    'high',
    '-pix_fmt',
    'yuv420p',
    '-movflags',
    '+faststart',
    '-crf',
    String(crf),
    out,
  ],
);
console.log(`media/hero-drone.mp4 ${mp4.bytes} crf=${mp4.level}`);

const poster = encodeWithinLimit(
  'media/hero-poster.jpg',
  POSTER_LIMIT,
  [3, 5, 8],
  (q, out) => [
    '-i',
    'public/media/hero-drone.mp4',
    '-frames:v',
    '1',
    '-map_metadata',
    '-1',
    '-q:v',
    String(q),
    out,
  ],
);
console.log(`media/hero-poster.jpg ${poster.bytes} q=${poster.level}`);
