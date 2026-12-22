import { readFile } from 'node:fs/promises';
import { parseArgs } from 'node:util';
import sharp from 'sharp';

const { values } = parseArgs({
  options: { site: { type: 'string' } },
});
const site = values.site ? new URL(values.site.replace(/\/?$/, '/')) : undefined;
if (site && site.protocol !== 'https:') {
  throw new Error('--site must be an HTTPS URL');
}

const games = JSON.parse(await readFile(new URL('../data/games.json', import.meta.url), 'utf8'));
const verifiedFields = ['coverSource', 'coverRightsSource', 'coverRightsStatus', 'coverEdition'];

async function downloadImage(url) {
  const response = await fetch(url, { signal: AbortSignal.timeout(15_000) });
  if (!response.ok) throw new Error(`HTTP ${response.status} from ${url}`);
  const contentType = response.headers.get('content-type');
  if (!contentType?.startsWith('image/')) {
    throw new Error(`Expected an image from ${url}, got ${contentType ?? 'no Content-Type'}`);
  }
  return Buffer.from(await response.arrayBuffer());
}

async function checkCover(game) {
  const { id, cover, coverVerified } = game;
  if (!cover) {
    if (coverVerified) throw new Error('Verified cover is missing');
    return 'missing';
  }
  const expectedPath = `/images/game-covers/${id}.webp`;
  if (coverVerified) {
    if (cover !== expectedPath) throw new Error(`Verified cover must use ${expectedPath}`);
    const missingField = verifiedFields.find(field => !game[field]?.trim());
    if (missingField) throw new Error(`Verified cover lacks ${missingField}`);
  }

  let bytes;
  if (cover === expectedPath) {
    bytes = await readFile(new URL(`../public${cover}`, import.meta.url));
    if (site) {
      const deployed = await downloadImage(new URL(cover.slice(1), site));
      if (!deployed.equals(bytes)) throw new Error('Deployed cover differs from the repository file');
    }
  } else if (cover.startsWith('data:image/') && cover.includes(';base64,')) {
    bytes = Buffer.from(cover.split(';base64,')[1], 'base64');
  } else if (site && cover.startsWith('https://')) {
    bytes = await downloadImage(cover);
  } else if (!site && cover.startsWith('https://')) {
    return 'remote';
  } else {
    throw new Error('Unsupported cover path or URL');
  }

  const image = sharp(bytes, { failOn: 'warning', limitInputPixels: 16_000_000 });
  const { format, width, height } = await image.metadata();
  await image.raw().toBuffer();
  const size = Math.max(width, height);
  if (coverVerified && (format !== 'webp' || size < 800 || size > 1200)) {
    throw new Error(`Expected WebP with long side 800–1200 px, got ${format} ${width}×${height}`);
  }
  console.log(`${id} ${format} ${width}×${height}${coverVerified ? '' : ' (legacy image)'}`);
  return 'checked';
}

const counts = { checked: 0, missing: 0, remote: 0, failed: 0 };
for (const game of games) {
  try {
    const result = await checkCover(game);
    counts[result]++;
  } catch (error) {
    console.error(`${game.id} ${error.message}${error.cause ? ` (${error.cause.code ?? error.cause.message})` : ''}`);
    counts.failed++;
  }
}
console.log(`Decoded ${counts.checked}, missing ${counts.missing}, remote unchecked ${counts.remote}, failed ${counts.failed}.`);
if (counts.failed) process.exitCode = 1;
