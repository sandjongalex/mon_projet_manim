// Generated from official JSON schemas. Do not edit.
import type { Format } from './common';

export type AnimationManifest = {
  schema_version: '1.0.0';
  project_id: string;
  production_mode: 'silent' | 'music_only' | 'narrated';
  animations: Array<{
    animation_id: string;
    path: string;
    duration_ms: number;
    video: Format;
    alpha: boolean;
  }>;
};
