import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, statSync, rmSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { bundle } from '@remotion/bundler';
import { selectComposition, renderMedia } from '@remotion/renderer';
import assert from 'node:assert/strict';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const ffmpeg = process.env.ALEXTECH_FFMPEG_PATH || 'ffmpeg';
const ffprobe = process.env.ALEXTECH_FFPROBE_PATH || 'ffprobe';
const run = (tool, args, maxBuffer = 1024 * 1024) =>
  execFileSync(tool, args, { cwd: root, timeout: 120000, maxBuffer });
const args = process.argv.slice(2);
try {
  assert(
    args.every((a) => ['--full', '--prepare'].includes(a)),
    'Unknown argument',
  );
  const assets = join(root, 'public', 'smoke-assets');
  mkdirSync(assets, { recursive: true });
  run(ffmpeg, [
    '-v',
    'error',
    '-y',
    '-f',
    'lavfi',
    '-i',
    'sine=frequency=440:sample_rate=48000:duration=5',
    '-af',
    'volume=0.2',
    '-c:a',
    'pcm_s16le',
    join(assets, 'tone.wav'),
  ]);
  run(ffmpeg, [
    '-v',
    'error',
    '-y',
    '-f',
    'lavfi',
    '-i',
    'color=black@0.0:s=120x120,format=rgba,drawbox=x=30:y=30:w=60:h=60:color=lime@1:t=fill:replace=1',
    '-frames:v',
    '1',
    '-threads',
    '1',
    join(assets, 'alpha.png'),
  ]);
  if (!args.includes('--prepare')) {
    const scale = args.includes('--full') ? 1 : 1 / 3;
    const outRoot = join(root, 'out');
    mkdirSync(outRoot, { recursive: true });
    const out = mkdtempSync(join(outRoot, 'smoke-'));
    const outputLocation = join(out, 'SmokeTest.mp4');
    const bundleDir = join(out, 'bundle');
    try {
      const serveUrl = await bundle({
        entryPoint: join(root, 'src', 'index.ts'),
        outDir: bundleDir,
        publicDir: join(root, 'public'),
      });
      const composition = await selectComposition({ serveUrl, id: 'SmokeTest' });
      assert.equal(composition.durationInFrames, 150);
      await renderMedia({
        composition,
        serveUrl,
        codec: 'h264',
        audioCodec: 'aac',
        outputLocation,
        scale,
        concurrency: 1,
      });
      const metadata = JSON.parse(
        run(ffprobe, [
          '-v',
          'error',
          '-show_streams',
          '-show_format',
          '-of',
          'json',
          outputLocation,
        ]).toString(),
      );
      const v = metadata.streams.find((s) => s.codec_type === 'video');
      const a = metadata.streams.find((s) => s.codec_type === 'audio');
      assert(v && a && statSync(outputLocation).size > 0);
      assert.equal(v.codec_name, 'h264');
      assert.equal(a.codec_name, 'aac');
      assert.equal(v.width, Math.round(1080 * scale));
      assert.equal(v.height, Math.round(1920 * scale));
      assert.equal(v.r_frame_rate, '30/1');
      if (v.nb_frames && v.nb_frames !== 'N/A') assert.equal(Number(v.nb_frames), 150);
      assert(Math.abs(Number(metadata.format.duration) - 5) < 0.15);
      assert(Math.abs(Number(a.duration) - 5) < 0.15);
      assert(Math.abs(Number(a.start_time)) < 0.1);
      const pixels = run(
        ffmpeg,
        [
          '-v',
          'error',
          '-i',
          outputLocation,
          '-frames:v',
          '1',
          '-f',
          'rawvideo',
          '-pix_fmt',
          'rgb24',
          '-',
        ],
        v.width * v.height * 3 + 1024 * 1024,
      );
      assert.equal(pixels.length, v.width * v.height * 3);
      const pixel = (x, y) => {
        const i = (Math.round(y * scale) * v.width + Math.round(x * scale)) * 3;
        return [...pixels.subarray(i, i + 3)];
      };
      const corner = pixel(192, 312);
      const center = pixel(240, 360);
      assert(
        corner.every((c, i) => Math.abs(c - [15, 23, 42][i]) < 25),
        'PNG transparent corner mismatch',
      );
      assert(center[1] > 150 && center[0] < 80 && center[2] < 80, 'PNG opaque center mismatch');
      console.log(
        JSON.stringify(
          {
            outputLocation,
            video: v,
            audio: a,
            pngAlpha: { corner, center, status: 'PASS' },
            bytes: statSync(outputLocation).size,
          },
          null,
          2,
        ),
      );
      console.log('PASS: Remotion smoke render');
    } finally {
      rmSync(bundleDir, { recursive: true, force: true });
    }
  }
} catch (error) {
  console.error(error);
  process.exitCode = 1;
}
