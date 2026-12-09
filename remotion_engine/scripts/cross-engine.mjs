import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { bundle } from '@remotion/bundler';
import { selectComposition, renderMedia } from '@remotion/renderer';

const [manifest, outputLocation, width, height] = process.argv.slice(2);
assert(
  (width === '360' && height === '640') || (width === '1080' && height === '1920'),
  'Invalid smoke resolution',
);
const root = dirname(dirname(fileURLToPath(import.meta.url)));
const inputProps = JSON.parse(readFileSync(manifest, 'utf8'));
const outDir = mkdtempSync(join(tmpdir(), 'alextech bundle '));
try {
  const serveUrl = await bundle({
    entryPoint: join(root, 'src', 'index.ts'),
    publicDir: join(root, 'public'),
    outDir,
  });
  const composition = await selectComposition({ serveUrl, id: 'CrossEngineSmoke', inputProps });
  assert.equal(composition.durationInFrames, 90);
  await renderMedia({
    composition,
    serveUrl,
    inputProps,
    outputLocation,
    codec: 'h264',
    audioCodec: 'aac',
    scale: Number(width) / 360,
    concurrency: 1,
  });
} finally {
  rmSync(outDir, { recursive: true, force: true });
}
