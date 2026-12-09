// Generated from official JSON schemas. Do not edit.
import type { QcResult } from './common';

export type QualityControlReport = {
  schema_version: '1.0.0';
  project_id: string;
  production_mode: 'silent' | 'music_only' | 'narrated';
  status: 'pass' | 'fail';
  checks: Array<QcResult>;
};
