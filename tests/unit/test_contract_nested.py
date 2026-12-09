"""Nested typed models and production semantic validator regression tests."""

from pathlib import Path

import pytest
from pydantic import BaseModel

from engine.core.contracts import list_contracts, load_contract
from engine.core.contracts.semantic_validator import validate_project_bundle
from engine.core.contracts.serialization import to_model

ROOT = Path(__file__).resolve().parents[2] / "contracts" / "examples" / "silent"


def bundle():
    return {name: load_contract(ROOT / f"{name}.json", name) for name in list_contracts()}


@pytest.mark.unit
def test_nested_models():
    project = to_model("project", load_contract(ROOT / "project.json", "project"))
    assert isinstance(project.video, BaseModel)
    assert project.video.fps == 30
    script = to_model("script", load_contract(ROOT / "script.json", "script"))
    assert isinstance(script.scenes[0], BaseModel)
    assert isinstance(script.scenes[0].educational_texts[0], BaseModel)


@pytest.mark.unit
@pytest.mark.parametrize(
    "change",
    [
        lambda d: d["timeline"]["events"][0].update(end_ms=3001),
        lambda d: d["timeline"].update(frame_count=89),
        lambda d: d["script"]["scenes"][0].update(duration_ms=4000),
        lambda d: d["timeline"]["events"][0].update(end_ms=0),
        lambda d: d["qc_report"]["checks"][1].update(status="pass"),
        lambda d: d["animation_manifest"].update(animations=[]),
        lambda d: d["script"]["scenes"][0]["educational_texts"][0].update(end_ms=3001),
        lambda d: d["captions"]["educational_texts"][0].update(content="Autre texte"),
        lambda d: d["project"].update(project_id="another"),
    ],
)
def test_production_semantic_rejection(change):
    documents = bundle()
    change(documents)
    assert not validate_project_bundle(documents).is_valid
