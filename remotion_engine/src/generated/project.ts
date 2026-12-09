// Generated from official JSON schemas. Do not edit.
import type { Format } from './common';

export type ProjectConfig = {
  schema_version: '1.0.0';
  project_id: string;
  production_mode: 'silent' | 'music_only' | 'narrated';
  title: string;
  video: Format;
  audio: {
    narration: boolean;
    music: boolean;
    sound_effects: boolean;
    voice?: {
      provider: string;
      voice_id: string;
    };
  };
};
