// Generated from official JSON schemas. Do not edit.
import type { Event, SceneTime, Track } from './common';

export type TimelineDocument = {
  schema_version: '1.0.0';
  project_id: string;
  production_mode: 'silent' | 'music_only' | 'narrated';
  total_duration_ms: number;
  fps: number;
  frame_count: number;
  scenes: Array<SceneTime>;
  events: Array<Event>;
  audio_tracks?: Array<Track>;
};
