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
    checks = index("qc_report", "checks", "check_id")
    declared_events: set[str] = set()
    declared_texts: set[str] = set()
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
        for field, key in (
            ("narration_segments", "segment_id"),
            ("transitions", "transition_id"),
            ("visual_effects", "effect_id"),
            ("media_requirements", "asset_id"),
            ("animation_requests", "animation_id"),
            ("audio_cues", "cue_id"),
        ):
            items = script.get(field, [])
            if len({item[key] for item in items}) != len(items):
                fail("script", f"/scenes/{i}/{field}", "DUPLICATE_IDENTIFIER")
        for field, key, manifest in (
            ("media_requirements", "asset_id", media),
            ("animation_requests", "animation_id", animations),
            ("audio_cues", "asset_id", media),
        ):
            for j, item in enumerate(script.get(field, [])):
                if item[key] not in manifest:
                    fail("script", f"/scenes/{i}/{field}/{j}/{key}", "INVALID_REFERENCE")
        for j, text in enumerate(script["educational_texts"]):
            pointer = f"/scenes/{i}/educational_texts/{j}"
            tid = text["text_id"]
            if tid in declared_texts:
                fail("script", pointer, "DUPLICATE_IDENTIFIER")
            declared_texts.add(tid)
            start, end = text["start_ms"], text["end_ms"]
            if not validate_interval(start, end, duration):
                fail("script", pointer, "INVALID_TIME_RANGE")
            if any(item["duration_ms"] > end - start for item in text["animations"]):
                fail("script", pointer, "DURATION_MISMATCH")
            resolved_text = {**text, "start_ms": a + start, "end_ms": a + end}
            if texts.get(tid) != resolved_text:
                fail("script", pointer, "INVALID_REFERENCE")
        for j, event in enumerate(script["events"]):
            if event["event_id"] in declared_events:
                fail("script", f"/scenes/{i}/events/{j}", "DUPLICATE_IDENTIFIER")
            declared_events.add(event["event_id"])
            if not validate_interval(event["start_ms"], event["end_ms"], duration):
                fail("script", f"/scenes/{i}/events/{j}", "INVALID_TIME_RANGE")
            resolved = events.get(event["event_id"])
            expected_event = {
                **event,
                "scene_id": scene["scene_id"],
                "start_ms": event["start_ms"] + a,
                "end_ms": event["end_ms"] + a,
            }
            if resolved != expected_event:
                fail("script", f"/scenes/{i}/events/{j}", "INVALID_REFERENCE")
    # Audio and speech-caption events may be generated from their own tracks.
    generated_kinds = {"music", "sound_effect", "narration", "speech_caption"}
    extra_events = set(events) - declared_events
    if any(events[eid]["event_type"] not in generated_kinds for eid in extra_events):
        fail("timeline", "/events", "INVALID_REFERENCE")
    if set(texts) != declared_texts:
        fail("captions", "/educational_texts", "INVALID_REFERENCE")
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
    mode = p["production_mode"]
    for check_id in ("video", "audio", "audio_license", "narration", "speech_sync"):
        check = checks.get(check_id)
        if check is None:
            fail("qc_report", "/checks", "MISSING_REQUIRED_FIELD")
            continue
        not_applicable = (check_id in ("audio", "audio_license") and mode == "silent") or (
            check_id in ("narration", "speech_sync") and mode != "narrated"
        )
        if (check["status"] == "not_applicable") != not_applicable:
            fail("qc_report", "/checks", "INVALID_PRODUCTION_MODE")
    failed = any(check["status"] == "fail" for check in checks.values())
    if (documents["qc_report"]["status"] == "fail") != failed:
        fail("qc_report", "/status", "QC_STATUS_MISMATCH")
    for i, animation in enumerate(animations.values()):
        if animation["video"]["fps"] != fps:
            fail("animation_manifest", f"/animations/{i}/video/fps", "VIDEO_FORMAT_MISMATCH")
    # A declared license reference or alpha flag is not proof of legal or physical validity.
    return report
