import Ajv2020 from 'ajv/dist/2020.js';
import { commonSchema, schemas, versions } from '../generated/schemas';

export type ContractName = keyof typeof schemas;
export interface ContractIssue {
  error_code: string;
  json_pointer: string;
  message: string;
}
export interface ContractReport {
  is_valid: boolean;
  errors: ContractIssue[];
}

const ajv = new Ajv2020({
  allErrors: true,
  strict: true,
  strictTypes: false,
  // Conditional subschemas may require properties declared in a parent schema.
  strictRequired: false,
  coerceTypes: false,
  removeAdditional: false,
  useDefaults: false,
  validateFormats: true,
});
ajv.addSchema(commonSchema);
for (const schema of Object.values(schemas)) ajv.addSchema(schema);

const codes: Record<string, string> = {
  required: 'MISSING_REQUIRED_FIELD',
  type: 'INVALID_FIELD_TYPE',
  additionalProperties: 'UNKNOWN_PROPERTY',
};

export function validateContract(name: ContractName, document: unknown): ContractReport {
  const failure = (error_code: string, json_pointer: string, message: string): ContractReport => ({
    is_valid: false,
    errors: [{ error_code, json_pointer, message }],
  });
  if (!Object.hasOwn(schemas, name)) return failure('UNKNOWN_CONTRACT', '', 'Unknown contract');
  if (typeof document !== 'object' || document === null || Array.isArray(document)) {
    return failure('INVALID_FIELD_TYPE', '', 'Expected an object');
  }
  if (!('schema_version' in document) || document.schema_version !== versions[name]) {
    return failure('UNSUPPORTED_SCHEMA_VERSION', '/schema_version', 'Unsupported schema version');
  }
  const validator = ajv.getSchema(schemas[name].$id);
  if (!validator) throw new Error('Schema not registered');
  if (validator(document)) return { is_valid: true, errors: [] };
  return {
    is_valid: false,
    errors: (validator.errors || []).map((error) => ({
      error_code: codes[error.keyword] || 'SCHEMA_CONSTRAINT',
      json_pointer: error.instancePath,
      message: 'Constraint failed: ' + error.keyword,
    })),
  };
}
