import { createHash } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const publicDir = join(root, 'public', 'pilot');

const assets = [
  {
    file: 'arduino.jpg',
    url: 'https://commons.wikimedia.org/wiki/Special:FilePath/Arduino%20Uno%20Rev3%20with%20Atmega328P.jpg?width=1600',
    page: 'https://commons.wikimedia.org/wiki/File:Arduino_Uno_Rev3_with_Atmega328P.jpg',
    author: 'HonCode',
    license: 'CC0 1.0',
    licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/',
  },
  {
    file: 'rtc.jpg',
    url: 'https://commons.wikimedia.org/wiki/Special:FilePath/DS3231%20based%20RTC%20module.jpg?width=1600',
    page: 'https://commons.wikimedia.org/wiki/File:DS3231_based_RTC_module.jpg',
    author: 'Suyash.dwivedi',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
  },
  {
    file: 'battery.jpg',
    url: 'https://commons.wikimedia.org/wiki/Special:FilePath/Battery-lithium-cr2032.jpg',
    page: 'https://commons.wikimedia.org/wiki/File:Battery-lithium-cr2032.jpg',
    author: 'Krzysztof Woźnica (KyloDee)',
    license: 'Public domain (author release)',
    licenseUrl: 'https://commons.wikimedia.org/wiki/Commons:Licensing',
  },
  {
    file: 'wiring.jpg',
    url: 'https://commons.wikimedia.org/wiki/Special:FilePath/Arduino%20con%20breadboard.jpg?width=1600',
    page: 'https://commons.wikimedia.org/wiki/File:Arduino_con_breadboard.jpg',
    author: 'Matteog2002',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
  },
  {
    file: 'jumpers.jpg',
    url: 'https://commons.wikimedia.org/wiki/Special:FilePath/JUMP-01%20%2814151979030%29.jpg?width=1600',
    page: 'https://commons.wikimedia.org/wiki/File:JUMP-01_(14151979030).jpg',
    author: 'oomlout',
    license: 'CC BY-SA 2.0 Generic',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/2.0/',
  },
];

await mkdir(publicDir, { recursive: true });

for (const asset of assets) {
  const response = await globalThis.fetch(asset.url, {
    headers: { 'User-Agent': 'ALEXTECH-VIDEO-ENGINE/1.0 (educational video production)' },
    signal: globalThis.AbortSignal.timeout(60000),
  });

  if (!response.ok) {
    throw new Error(`Download failed for ${asset.file}: HTTP ${response.status}`);
  }

  const contentType = response.headers.get('content-type') ?? '';
  if (!contentType.toLowerCase().includes('image/jpeg')) {
    throw new Error(`Unexpected content type for ${asset.file}: ${contentType}`);
  }

  const bytes = Buffer.from(await response.arrayBuffer());
  if (bytes.length < 10000 || bytes.length > 12000000) {
    throw new Error(`Unexpected file size for ${asset.file}: ${bytes.length}`);
  }

  const destination = join(publicDir, asset.file);
  await writeFile(destination, bytes);
  const sha256 = createHash('sha256').update(bytes).digest('hex');
  process.stdout.write(
    JSON.stringify({
      file: asset.file,
      bytes: bytes.length,
      sha256,
      source: asset.page,
      author: asset.author,
      license: asset.license,
      licenseUrl: asset.licenseUrl,
    }) + '\n',
  );
}
