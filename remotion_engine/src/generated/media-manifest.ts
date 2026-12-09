// Generated from official JSON schemas. Do not edit.
export type MediaManifest = {
  schema_version: '1.0.0';
  project_id: string;
  production_mode: 'silent' | 'music_only' | 'narrated';
  assets: Array<{
    asset_id: string;
    path: string;
    kind: 'image' | 'video' | 'music' | 'sound_effect';
    source: string;
    license_reference: string;
    attribution: string;
  }>;
};
