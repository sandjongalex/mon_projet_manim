// Generated from official JSON schemas. Do not edit.
import type { Scene } from './common';

export type ScriptDocument = {
  schema_version: '1.0.0';
  project_id: string;
  production_mode: 'silent' | 'music_only' | 'narrated';
  scenes: Array<Scene>;
};
