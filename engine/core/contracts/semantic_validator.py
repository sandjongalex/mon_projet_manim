"""Cross-contract checks on structurally valid documents."""

from typing import Any

from .errors import Issue, ValidationReport
from .schema_validator import validate_contract
from .timing import frame_count, interval_frames, validate_interval


def validate_project_bundle(documents: dict[str, dict[str, Any]]) -> ValidationReport:
    report = ValidationReport("bundle", None)

    def fail(name: str, pointer: str, code: str) -> None:
        report.errors.append(Issue(code, name, "1.0.0", pointer, code))

    required = {
        "project",
        "script",
        "timeline",
        "captions",
        "render_manifest",
        "media_manifest",
        "animation_manifest",
        "qc_report",
    }
    for name in sorted(required - documents.keys()):
        fail(name, "", "MISSING_CONTRACT")
    for name, doc in documents.items():
        report.errors.extend(validate_contract(name, doc).errors)
    if report.errors:
        return report
    p, t, r = (documents[n] for n in ("project", "timeline", "render_manifest"))
    for name, doc in documents.items():
        for field in ("project_id", "schema_version", "production_mode"):
            if doc[field] != p[field]:
                fail(name, "/" + field, "BUNDLE_MISMATCH")
    total, fps = t["total_duration_ms"], t["fps"]
    if t["frame_count"] != frame_count(total, fps):
        fail("timeline", "/frame_count", "FRAME_COUNT_MISMATCH")
    for field in ("total_duration_ms", "frame_count", "events"):
        if r[field] != t[field]:
            fail("render_manifest", "/" + field, "BUNDLE_MISMATCH")
    if r.get("audio_tracks", []) != t.get("audio_tracks", []):
        fail("render_manifest", "/audio_tracks", "BUNDLE_MISMATCH")
    if r["video"] != p["video"] or p["video"]["fps"] != fps:
        fail("render_manifest", "/video", "VIDEO_FORMAT_MISMATCH")

    def index(name: str, field: str, key: str) -> dict[str, Any]:
        result: dict[str, Any] = {}
        for i, item in enumerate(documents[name].get(field, [])):
            if item[key] in result:
                fail(name, f"/{field}/{i}/{key}", "DUPLICATE_IDENTIFIER")
            result[item[key]] = item
        return result

    scenes = index("timeline", "scenes", "scene_id")
    scripts = index("script", "scenes", "scene_id")
    events = index("timeline", "events", "event_id")
    tracks = index("timeline", "audio_tracks", "track_id")
    texts = index("captions", "educational_texts", "text_id")
    captions = index("captions", "speech_captions", "caption_id")
    media = index("media_manifest", "assets", "asset_id")
    animations = index("animation_manifest", "animations", "animation_id")
    index("qc_report", "checks", "check_id")
    if list(scenes) != list(scripts):
        fail("timeline", "/scenes", "SCENE_ORDER_MISMATCH")
    cursor = 0
    for i, scene in enumerate(t["scenes"]):
        a, b = scene["start_ms"], scene["end_ms"]
        if a != cursor or not validate_interval(a, b, total):
            fail("timeline", f"/scenes/{i}", "INVALID_TIME_RANGE")
        cursor = b
        script = scripts.get(scene["scene_id"])
        if script is None:
            continue
        duration = b - a
        policy = script["duration_policy"]
        if policy == "fixed" and script["duration_ms"] != duration:
            fail("script", f"/scenes/{i}/duration_ms", "DURATION_MISMATCH")
        if policy == "content":
            ends = [e["end_ms"] for e in script["events"] + script["educational_texts"]]
            if max(ends, default=0) + script.get("padding_ms", 0) != duration:
                fail("script", f"/scenes/{i}", "DURATION_MISMATCH")
        if policy == "narration":
            voice = [
                x
                for x in tracks.values()
                if x["kind"] == "narration" and x["scene_id"] == scene["scene_id"]
            ]
            expected = {x["segment_id"] for x in script["narration_segments"]}
            if {x["segment_id"] for x in voice} != expected or not voice:
                fail("script", f"/scenes/{i}", "INVALID_REFERENCE")
            elif max(x["end_ms"] for x in voice) - a + script.get("padding_ms", 0) != duration:
                fail("script", f"/scenes/{i}", "DURATION_MISMATCH")
        for j, event in enumerate(script["events"]):
            resolved = events.get(event["event_id"])
            expected_event = {
                **event,
                "scene_id": scene["scene_id"],
                "start_ms": event["start_ms"] + a,
                "end_ms": event["end_ms"] + a,
            }
            if resolved != expected_event:
                fail("script", f"/scenes/{i}/events/{j}", "INVALID_REFERENCE")
    if cursor != total:
        fail("timeline", "/total_duration_ms", "DURATION_MISMATCH")
    targets = {
        "educational_text": texts,
        "speech_caption": captions,
        "animation": animations,
        "media": media,
    }
    for kind in ("narration", "music", "sound_effect"):
        targets[kind] = {k: v for k, v in tracks.items() if v["kind"] == kind}
    for i, event in enumerate(t["events"]):
        pointer = f"/events/{i}"
        scene = scenes.get(event["scene_id"])
        a, b = event["start_ms"], event["end_ms"]
        if scene is None:
            fail("timeline", pointer + "/scene_id", "INVALID_REFERENCE")
        elif not (scene["start_ms"] <= a < b <= scene["end_ms"] <= total):
            fail("timeline", pointer, "INVALID_TIME_RANGE")
        elif interval_frames(a, b, fps) == 0:
            fail("timeline", pointer, "EMPTY_FRAME_INTERVAL")
        kind, target = event["event_type"], event["target_reference"]
        if kind in targets and target not in targets[kind]:
            fail("timeline", pointer + "/target_reference", "INVALID_REFERENCE")
        if kind in ("transition", "visual_effect"):
            script = scripts.get(event["scene_id"], {})
            field, key = (
                ("transitions", "transition_id")
                if kind == "transition"
                else ("visual_effects", "effect_id")
            )
            matching = [x for x in script.get(field, []) if x[key] == target]
            if len(matching) != 1:
                fail("timeline", pointer + "/target_reference", "INVALID_REFERENCE")
            elif kind == "transition" and matching[0]["duration_ms"] != b - a:
                fail("timeline", pointer, "DURATION_MISMATCH")
    for flag, kind in (
        ("narration", "narration"),
        ("music", "music"),
        ("sound_effects", "sound_effect"),
    ):
        if p["audio"][flag] != any(x["kind"] == kind for x in tracks.values()):
            fail("project", "/audio/" + flag, "INVALID_PRODUCTION_MODE")
    for i, track in enumerate(tracks.values()):
        a, b = track["start_ms"], track["end_ms"]
        if not validate_interval(a, b, total):
            fail("timeline", f"/audio_tracks/{i}", "INVALID_TIME_RANGE")
        for word in track.get("words", []):
            if not a <= word["start_ms"] < word["end_ms"] <= b:
                fail("timeline", f"/audio_tracks/{i}/words", "INVALID_TIME_RANGE")
    for i, text in enumerate(texts.values()):
        a, b = text["start_ms"], text["end_ms"]
        if not validate_interval(a, b, total):
            fail("captions", f"/educational_texts/{i}", "INVALID_TIME_RANGE")
        if any(x["duration_ms"] > b - a for x in text["animations"]):
            fail("captions", f"/educational_texts/{i}/animations", "DURATION_MISMATCH")
    for i, caption in enumerate(captions.values()):
        track = tracks.get(caption["narration_track_id"])
        if track is None or track["kind"] != "narration":
            fail("captions", f"/speech_captions/{i}", "INVALID_REFERENCE")
        elif not (track["start_ms"] <= caption["start_ms"] < caption["end_ms"] <= track["end_ms"]):
            fail("captions", f"/speech_captions/{i}", "INVALID_TIME_RANGE")
    return report
