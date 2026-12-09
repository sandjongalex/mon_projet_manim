// Generated from official JSON schemas. Do not edit.
export type Id = string;

export type Path = string;

export type Mode = 'silent' | 'music_only' | 'narrated';

export type Format = { width: number; height: number; fps: number };

export type Word = { word: string; start_ms: number; end_ms: number };

export type Track = {
  track_id: string;
  kind: 'narration' | 'music' | 'sound_effect';
  path: string;
  start_ms: number;
  end_ms: number;
  license_reference: string;
  words?: Array<{ word: string; start_ms: number; end_ms: number }>;
  scene_id?: string;
  segment_id?: string;
};

export type Event = {
  event_id: string;
  scene_id: string;
  event_type:
    | 'educational_text'
    | 'speech_caption'
    | 'animation'
    | 'media'
    | 'transition'
    | 'visual_effect'
    | 'narration'
    | 'music'
    | 'sound_effect';
  start_ms: number;
  end_ms: number;
  target_reference: string;
};

export type EducationalText = {
  text_id: string;
  content: string;
  content_type: 'plain' | 'numeric' | 'formula' | 'code';
  start_ms: number;
  end_ms: number;
  animations: Array<{
    type: 'appear' | 'typewriter' | 'highlight' | 'position' | 'scale' | 'fade';
    duration_ms: number;
    words?: Array<string>;
    from?: Array<number>;
    to?: Array<number>;
  }>;
};

export type SpeechCaption = {
  caption_id: string;
  narration_track_id: string;
  content: string;
  start_ms: number;
  end_ms: number;
  words?: Array<{ word: string; start_ms: number; end_ms: number }>;
};

export type Scene = {
  scene_id: string;
  pedagogical_role: string;
  duration_policy: 'fixed' | 'content' | 'narration';
  duration_ms?: number;
  padding_ms?: number;
  educational_texts: Array<{
    text_id: string;
    content: string;
    content_type: 'plain' | 'numeric' | 'formula' | 'code';
    start_ms: number;
    end_ms: number;
    animations: Array<{
      type: 'appear' | 'typewriter' | 'highlight' | 'position' | 'scale' | 'fade';
      duration_ms: number;
      words?: Array<string>;
      from?: Array<number>;
      to?: Array<number>;
    }>;
  }>;
  events: Array<{
    event_id: string;
    event_type:
      | 'educational_text'
      | 'speech_caption'
      | 'animation'
      | 'media'
      | 'transition'
      | 'visual_effect'
      | 'narration'
      | 'music'
      | 'sound_effect';
    target_reference: string;
    start_ms: number;
    end_ms: number;
  }>;
  narration_segments?: Array<{ segment_id: string; text: string }>;
  media_requirements?: Array<{
    asset_id: string;
    description: string;
    kind: 'image' | 'video' | 'music' | 'sound_effect';
  }>;
  animation_requests?: Array<{ animation_id: string; description: string }>;
  transitions?: Array<{
    transition_id: string;
    kind: 'cut' | 'fade' | 'slide' | 'crossfade';
    duration_ms: number;
  }>;
  visual_effects?: Array<{
    effect_id: string;
    kind: 'highlight' | 'zoom' | 'pulse' | 'fade';
    description: string;
  }>;
  audio_cues?: Array<{ cue_id: string; asset_id: string; kind: 'music' | 'sound_effect' }>;
};

export type SceneTime = { scene_id: string; start_ms: number; end_ms: number };

export type QcResult = {
  check_id: string;
  status: 'pass' | 'fail' | 'not_applicable';
  detail: string;
};
