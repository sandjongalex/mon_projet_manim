import copy
import json
from pathlib import Path

import pytest
from jsonschema import Draft202012Validator
from referencing import Registry, Resource

ROOT = Path(__file__).resolve().parents[2] / "contracts"
SCHEMAS = {
    p.name.removesuffix(".schema.json"): json.loads(p.read_text(encoding="utf-8"))
    for p in (ROOT / "schemas").glob("*.json")
}
RESOURCES = [(s["$id"], Resource.from_contents(s)) for s in SCHEMAS.values()]
REGISTRY = Registry().with_resources(RESOURCES)
MODES = ("silent", "music_only", "narrated")
pytestmark = pytest.mark.unit


def load(mode):
    return {
        p.stem: json.loads(p.read_text(encoding="utf-8"))
        for p in (ROOT / "examples" / mode).glob("*.json")
    }


def valid(name, doc):
    Draft202012Validator(SCHEMAS[name], registry=REGISTRY).validate(doc)


def semantic(d):
    p, t, r = (d[k] for k in ("project", "timeline", "render_manifest"))
    assert all(
        x["production_mode"] == p["production_mode"] and x["project_id"] == p["project_id"]
        for x in d.values()
    )
    total, fps = t["total_duration_ms"], t["fps"]
    assert t["frame_count"] == (total * fps + 999) // 1000
    assert r["frame_count"] == t["frame_count"] and r["total_duration_ms"] == total
    assert p["video"] == r["video"] and p["video"]["fps"] == fps
    assert r["events"] == t["events"] and r.get("audio_tracks", []) == t.get("audio_tracks", [])
    scenes = {s["scene_id"]: s for s in t["scenes"]}
    assert len(scenes) == len(t["scenes"])
    cursor = 0
    for s in t["scenes"]:
        assert s["start_ms"] == cursor < s["end_ms"] <= total
        cursor = s["end_ms"]
    assert cursor == total
    scripts = {s["scene_id"]: s for s in d["script"]["scenes"]}
    assert set(scripts) == set(scenes)
    for sid, s in scripts.items():
        duration = scenes[sid]["end_ms"] - scenes[sid]["start_ms"]
        if s["duration_policy"] == "fixed":
            assert s["duration_ms"] == duration
        if s["duration_policy"] == "content":
            content_end = max(e["end_ms"] for e in s["events"] + s["educational_texts"])
            assert duration == content_end + s.get("padding_ms", 0)
        if s["duration_policy"] == "narration":
            voice = [a for a in t.get("audio_tracks", []) if a["kind"] == "narration"]
            voice = [a for a in voice if a["scene_id"] == sid]
            assert voice
            segment_ids = {x["segment_id"] for x in s["narration_segments"]}
            assert {a["segment_id"] for a in voice} == segment_ids
            voice_end = max(a["end_ms"] for a in voice) - scenes[sid]["start_ms"]
            assert duration == voice_end + s.get("padding_ms", 0)
        for e in s["events"] + s["educational_texts"]:
            assert 0 <= e["start_ms"] < e["end_ms"] <= duration
        for text in s["educational_texts"]:
            display_ms = text["end_ms"] - text["start_ms"]
            assert all(a["duration_ms"] <= display_ms for a in text["animations"])
        for e in s["events"]:
            if e["event_type"] == "transition":
                transitions = {x["transition_id"]: x for x in s.get("transitions", [])}
                transition = transitions[e["target_reference"]]
                assert transition["duration_ms"] == e["end_ms"] - e["start_ms"]
            if e["event_type"] == "visual_effect":
                effect_ids = {x["effect_id"] for x in s.get("visual_effects", [])}
                assert e["target_reference"] in effect_ids
            offset = scenes[sid]["start_ms"]
            event = {**e, "scene_id": sid}
            event.update(start_ms=e["start_ms"] + offset, end_ms=e["end_ms"] + offset)
            assert event in t["events"]
    assert len({e["event_id"] for e in t["events"]}) == len(t["events"])
    for e in t["events"]:
        s = scenes[e["scene_id"]]
        assert s["start_ms"] <= e["start_ms"] < e["end_ms"] <= s["end_ms"]
        assert (e["start_ms"] * fps + 999) // 1000 < (e["end_ms"] * fps + 999) // 1000
    tracks = {a["track_id"]: a for a in t.get("audio_tracks", [])}
    assert len(tracks) == len(t.get("audio_tracks", []))
    audio_kinds = {"narration": "narration", "music": "music", "sound_effects": "sound_effect"}
    for key, kind in audio_kinds.items():
        assert p["audio"][key] == any(a["kind"] == kind for a in tracks.values())
    for a in tracks.values():
        assert 0 <= a["start_ms"] < a["end_ms"] <= total
        for w in a.get("words", []):
            assert a["start_ms"] <= w["start_ms"] < w["end_ms"] <= a["end_ms"]
    targets = {
        "educational_text": {x["text_id"] for x in d["captions"]["educational_texts"]},
        "speech_caption": {x["caption_id"] for x in d["captions"].get("speech_captions", [])},
        "animation": {x["animation_id"] for x in d["animation_manifest"]["animations"]},
        "media": {x["asset_id"] for x in d["media_manifest"]["assets"]},
    }
    for kind in ("music", "sound_effect", "narration"):
        targets[kind] = {a["track_id"] for a in tracks.values() if a["kind"] == kind}
    for event in t["events"]:
        if event["event_type"] in targets:
            assert event["target_reference"] in targets[event["event_type"]]
    for c in d["captions"].get("speech_captions", []):
        a = tracks[c["narration_track_id"]]
        assert a["kind"] == "narration"
        assert a["start_ms"] <= c["start_ms"] < c["end_ms"] <= a["end_ms"]
    checks = {x["check_id"]: x["status"] for x in d["qc_report"]["checks"]}
    assert len(checks) == len(d["qc_report"]["checks"])
    for key in ("narration", "speech_sync"):
        assert (checks[key] == "not_applicable") == (p["production_mode"] != "narrated")
    for key in ("audio", "audio_license"):
        assert (checks[key] == "not_applicable") == (p["production_mode"] == "silent")
    assert (d["qc_report"]["status"] == "fail") == ("fail" in checks.values())


@pytest.mark.parametrize("name", sorted(SCHEMAS))
def test_schema(name):
    Draft202012Validator.check_schema(SCHEMAS[name])


@pytest.mark.parametrize("mode", MODES)
def test_examples(mode):
    d = load(mode)
    assert set(d) == set(SCHEMAS) - {"common"}
    for n, doc in d.items():
        valid(n, doc)
    semantic(d)


def copy_tracks(doc):
    doc.update(audio_tracks=load("music_only")["timeline"]["audio_tracks"])


def add_voice(doc):
    doc["audio"].update(voice={"provider": "x", "voice_id": "x"})


def copy_captions(doc):
    doc.update(speech_captions=load("narrated")["captions"]["speech_captions"])


@pytest.mark.parametrize(
    "mode,name,change",
    [
        ("silent", "project", lambda d: d["audio"].update(narration=True)),
        ("silent", "project", add_voice),
        ("silent", "script", lambda d: d["scenes"][0].update(duration_policy="narration")),
        ("silent", "timeline", copy_tracks),
        ("silent", "captions", copy_captions),
        ("silent", "render_manifest", copy_tracks),
        ("music_only", "project", lambda d: d["audio"].update(music=False)),
        ("music_only", "timeline", lambda d: d.update(audio_tracks=[])),
        ("narrated", "timeline", lambda d: d.update(audio_tracks=[])),
        ("narrated", "project", lambda d: d["audio"].pop("voice")),
        ("silent", "qc_report", lambda d: d["checks"][1].update(status="pass")),
        ("music_only", "qc_report", lambda d: d["checks"][1].update(status="not_applicable")),
        ("narrated", "qc_report", lambda d: d["checks"][2].update(status="not_applicable")),
        ("narrated", "qc_report", lambda d: d["checks"][0].update(status="fail")),
        ("silent", "script", lambda d: d["scenes"][0].pop("duration_ms")),
    ],
)
def test_rejection(mode, name, change):
    doc = copy.deepcopy(load(mode)[name])
    change(doc)
    assert not Draft202012Validator(SCHEMAS[name], registry=REGISTRY).is_valid(doc)


@pytest.mark.parametrize(
    "change",
    [
        lambda d: d["timeline"]["events"][0].update(end_ms=3001),
        lambda d: d["timeline"].update(frame_count=89),
        lambda d: d["script"]["scenes"][0].update(duration_ms=4000),
        lambda d: d["timeline"]["events"][0].update(end_ms=0),
        lambda d: d["qc_report"]["checks"][1].update(status="pass"),
        lambda d: d["animation_manifest"].update(animations=[]),
    ],
)
def test_semantic_rejection(change):
    d = load("silent")
    change(d)
    with pytest.raises(AssertionError):
        semantic(d)


@pytest.mark.parametrize(
    "animation",
    [
        {"type": "appear", "duration_ms": 200},
        {"type": "typewriter", "duration_ms": 200},
        {"type": "highlight", "duration_ms": 200, "words": ["tension"]},
        {"type": "position", "duration_ms": 200, "from": [0, 0], "to": [100, 200]},
        {"type": "scale", "duration_ms": 200, "from": [1], "to": [1.5]},
        {"type": "fade", "duration_ms": 200, "from": [0], "to": [1]},
    ],
)
def test_educational_animation(animation):
    doc = load("silent")["captions"]
    doc["educational_texts"][0]["animations"] = [animation]
    valid("captions", doc)
