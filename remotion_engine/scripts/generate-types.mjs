import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath, URL } from 'node:url';
import { join } from 'node:path';
import prettier from 'prettier';

const root = fileURLToPath(new URL('../../contracts/', import.meta.url));
const out = fileURLToPath(new URL('../src/generated/', import.meta.url));
const read = async (name) => JSON.parse(await readFile(join(root, name), 'utf8'));
const registry = await read('registry.json');
const common = await read(registry.shared_schema);
const schemas = {};
for (const [name, entry] of Object.entries(registry.contracts)) {
  schemas[name] = await read(entry.schema);
}

const header = '// Generated from official JSON schemas. Do not edit.\n';
const pascal = (s) =>
  s
    .split('_')
    .map((x) => x[0].toUpperCase() + x.slice(1))
    .join('');
const names = {
  project: 'ProjectConfig',
  script: 'ScriptDocument',
  timeline: 'TimelineDocument',
  captions: 'CaptionsDocument',
  qc_report: 'QualityControlReport',
  media_manifest: 'MediaManifest',
  animation_manifest: 'AnimationManifest',
  render_manifest: 'RenderManifest',
};

function typeOf(schema) {
  if (schema.$ref) {
    if (!schema.$ref.startsWith(common.$id + '#/$defs/')) {
      throw new Error('Unsupported reference: ' + schema.$ref);
    }
    const key = schema.$ref.split('/').at(-1);
    if (!(key in common.$defs)) throw new Error('Unknown definition: ' + key);
    return pascal(key);
  }
  if ('const' in schema) return JSON.stringify(schema.const);
  if (schema.enum) return schema.enum.map((x) => JSON.stringify(x)).join(' | ');
  if (schema.type === 'string') return 'string';
  if (schema.type === 'integer' || schema.type === 'number') return 'number';
  if (schema.type === 'boolean') return 'boolean';
  if (schema.type === 'array') return 'Array<' + typeOf(schema.items) + '>';
  if (schema.type === 'object') {
    const fields = Object.entries(schema.properties || {}).map(([key, value]) => {
      const optional = schema.required?.includes(key) ? '' : '?';
      return JSON.stringify(key) + optional + ': ' + typeOf(value) + ';';
    });
    return '{' + fields.join('\n') + '}';
  }
  throw new Error('Unsupported schema type: ' + JSON.stringify(schema));
}

const files = {};
const definitions = Object.entries(common.$defs).map(
  ([key, value]) => 'export type ' + pascal(key) + ' = ' + typeOf(value) + ';\n',
);
files['common.ts'] = header + definitions.join('\n');

for (const [name, schema] of Object.entries(schemas)) {
  const body = typeOf(schema);
  const matches = [...JSON.stringify(schema).matchAll(/#\/\$defs\/([^"]+)/g)];
  const refs = [...new Set(matches.map((match) => pascal(match[1])))]
    .filter((ref) => new RegExp('\\b' + ref + '\\b').test(body))
    .sort();
  const imports = refs.length ? 'import type { ' + refs.join(', ') + " } from './common';\n\n" : '';
  files[name.replaceAll('_', '-') + '.ts'] =
    header + imports + 'export type ' + names[name] + ' = ' + body + ';\n';
}
const exports = Object.keys(schemas).map(
  (name) => "export * from './" + name.replaceAll('_', '-') + "';\n",
);
files['index.ts'] = header + "export * from './common';\n" + exports.join('');
const versions = Object.fromEntries(
  Object.entries(registry.contracts).map(([name, entry]) => [name, entry.version]),
);
files['schemas.ts'] =
  header +
  'export const commonSchema = ' +
  JSON.stringify(common, null, 2) +
  ';\n\nexport const schemas = ' +
  JSON.stringify(schemas, null, 2) +
  ';\n\nexport const versions = ' +
  JSON.stringify(versions, null, 2) +
  ';\n';

const check = process.argv.includes('--check');
const formatted = {};
for (const [name, source] of Object.entries(files)) {
  formatted[name] = await prettier.format(source, {
    parser: 'typescript',
    singleQuote: true,
    trailingComma: 'all',
    printWidth: 100,
  });
}
if (!check) await mkdir(out, { recursive: true });
for (const [name, source] of Object.entries(formatted)) {
  const path = join(out, name);
  if (check) {
    if ((await readFile(path, 'utf8')).replaceAll('\r\n', '\n') !== source) {
      throw new Error('Generated file differs: ' + name);
    }
  } else {
    await writeFile(path, source, 'utf8');
  }
}
console.log(
  Object.keys(formatted).length + ' contract files ' + (check ? 'verified' : 'generated'),
);
