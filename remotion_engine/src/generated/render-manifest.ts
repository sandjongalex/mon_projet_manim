// Generated from official JSON schemas. Do not edit.
import type { Event, Format, Path, Track } from './common';

export type RenderManifest = {
  schema_version: '1.0.0';
  project_id: string;
  production_mode: 'silent' | 'music_only' | 'narrated';
  composition_id: string;
  video: Format;
  timeline_path: string;
  total_duration_ms: number;
  frame_count: number;
  events: Array<Event>;
  audio_tracks?: Array<Track>;
  output_path: string;
  media_manifest_path: Path;
  animation_manifest_path: Path;
  captions_path: Path;
};
