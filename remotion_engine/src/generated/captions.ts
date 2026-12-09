// Generated from official JSON schemas. Do not edit.
import type { EducationalText, SpeechCaption } from './common';

export type CaptionsDocument = {
  schema_version: '1.0.0';
  project_id: string;
  production_mode: 'silent' | 'music_only' | 'narrated';
  educational_texts: Array<EducationalText>;
  speech_captions?: Array<SpeechCaption>;
};
