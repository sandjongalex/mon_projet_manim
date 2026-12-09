import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { validateContract, type ContractName } from '../src/contracts';
import { schemas } from '../src/generated/schemas';

const modes = ['silent', 'music_only', 'narrated'];
const names = Object.keys(schemas) as ContractName[];

function example(mode: string, name: ContractName): Record<string, unknown> {
  return JSON.parse(
    readFileSync(
      new URL('../../contracts/examples/' + mode + '/' + name + '.json', import.meta.url),
      'utf8',
    ),
  );
}

describe('official contract fixtures', () => {
  for (const mode of modes) {
    for (const name of names) {
      it(mode + ' ' + name, () => {
        const data = example(mode, name);
        expect(validateContract(name, data)).toEqual({ is_valid: true, errors: [] });
        expect(validateContract(name, { ...data, schema_version: '99.0.0' }).is_valid).toBe(false);
        expect(validateContract(name, { ...data, project_id: 123 }).is_valid).toBe(false);
        expect(validateContract(name, { ...data, unexpected: true }).is_valid).toBe(false);
        const missing = { ...data };
        delete missing.project_id;
        expect(validateContract(name, missing).is_valid).toBe(false);
      });
    }
  }
  it('rejects narration on a silent project', () => {
    const data = example('silent', 'project');
    data.audio = { narration: true, music: false, sound_effects: false };
    expect(validateContract('project', data).is_valid).toBe(false);
  });
});
