import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { validateContract, type ContractName } from '../src/contracts';
import { schemas } from '../src/generated/schemas';

interface ParityCase {
  id: string;
  op: 'identity' | 'set' | 'delete';
  key?: string;
  value?: unknown;
  expected: boolean;
}

const cases: ParityCase[] = JSON.parse(
  readFileSync(
    new URL('../../tests/fixtures/contracts/parity_cases.json', import.meta.url),
    'utf8',
  ),
);
const modes = ['silent', 'music_only', 'narrated'];
const names = Object.keys(schemas) as ContractName[];

describe('shared Python and TypeScript acceptance cases', () => {
  for (const mode of modes) {
    for (const name of names) {
      it(mode + ' ' + name, () => {
        const original: Record<string, unknown> = JSON.parse(
          readFileSync(
            new URL('../../contracts/examples/' + mode + '/' + name + '.json', import.meta.url),
            'utf8',
          ),
        );
        for (const test of cases) {
          const document = { ...original };
          if (test.op === 'set' && test.key) document[test.key] = test.value;
          if (test.op === 'delete' && test.key) delete document[test.key];
          expect(validateContract(name, document).is_valid, test.id).toBe(test.expected);
        }
      });
    }
  }
});
