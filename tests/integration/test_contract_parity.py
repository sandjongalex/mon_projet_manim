"""Shared structural acceptance cases for Python and TypeScript."""

import json
from pathlib import Path

import pytest

from engine.core.contracts import list_contracts, load_contract, validate_contract

ROOT = Path(__file__).resolve().parents[2]
CASES = json.loads(
    (ROOT / "tests" / "fixtures" / "contracts" / "parity_cases.json").read_text(encoding="utf-8")
)


@pytest.mark.integration
@pytest.mark.parametrize("mode", ["silent", "music_only", "narrated"])
@pytest.mark.parametrize("name", list_contracts())
def test_shared_parity(mode: str, name: str) -> None:
    original = load_contract(ROOT / "contracts" / "examples" / mode / f"{name}.json", name)
    for case in CASES:
        document = original.copy()
        if case["op"] == "set":
            document[case["key"]] = case["value"]
        elif case["op"] == "delete":
            document.pop(case["key"])
        assert validate_contract(name, document).is_valid == case["expected"], case["id"]
