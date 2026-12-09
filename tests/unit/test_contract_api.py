import json
from pathlib import Path

import pytest

from engine.core.contracts import list_contracts, load_contract, validate_contract
from engine.core.contracts.errors import ContractLoadError
from engine.core.contracts.loader import read_json
from engine.core.contracts.semantic_validator import validate_project_bundle
from engine.core.contracts.serialization import to_json, to_model
from engine.core.contracts.timing import frame_count, interval_frames

ROOT = Path(__file__).resolve().parents[2] / "contracts" / "examples"
pytestmark = pytest.mark.unit


@pytest.mark.parametrize("mode", ["silent", "music_only", "narrated"])
def test_bundle(mode: str) -> None:
    docs = {name: load_contract(ROOT / mode / f"{name}.json", name) for name in list_contracts()}
    assert validate_project_bundle(docs).is_valid
    for name, doc in docs.items():
        assert json.loads(to_json(to_model(name, doc))) == doc
    docs["timeline"]["frame_count"] -= 1
    assert not validate_project_bundle(docs).is_valid


@pytest.mark.parametrize(
    "raw", ['{"a":1,"a":2}', '{"a":NaN}', '{"a":Infinity}', '{"a":1e999}', "{"]
)
def test_bad_json(tmp_path: Path, raw: str) -> None:
    path = tmp_path / "bad.json"
    path.write_text(raw, encoding="utf-8")
    with pytest.raises(ContractLoadError):
        read_json(path, "project")


@pytest.mark.parametrize("fps", [24, 25, 30, 60])
def test_timing(fps: int) -> None:
    assert frame_count(3000, fps) == 3 * fps
    assert interval_frames(0, 1234, fps) + interval_frames(1234, 3000, fps) == 3 * fps


def test_version_and_type() -> None:
    doc = load_contract(ROOT / "silent" / "project.json", "project")
    doc["schema_version"] = "99.0.0"
    assert validate_contract("project", doc).errors[0].error_code == "UNSUPPORTED_SCHEMA_VERSION"
    doc["schema_version"] = "1.0.0"
    doc["video"]["fps"] = "30"
    assert not validate_contract("project", doc).is_valid
