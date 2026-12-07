import importlib
import importlib.metadata
import sys
import tomllib
from pathlib import Path

import pytest
from packaging.requirements import Requirement
from packaging.utils import canonicalize_name

pytestmark = pytest.mark.unit


def test_python_version() -> None:
    assert sys.version_info[:2] == (3, 12)
    assert sys.prefix != sys.base_prefix


@pytest.mark.parametrize("module", ["engine", "pydantic", "jsonschema"])
def test_imports(module: str) -> None:
    assert importlib.import_module(module)


def test_declared_dependencies() -> None:
    root = Path(__file__).resolve().parents[2]
    config = tomllib.loads((root / "pyproject.toml").read_text(encoding="utf-8"))
    lock = tomllib.loads((root / "uv.lock").read_text(encoding="utf-8"))
    locked = {canonicalize_name(p["name"]) for p in lock["package"]}
    for spec in config["project"]["dependencies"] + config["dependency-groups"]["dev"]:
        req = Requirement(spec)
        assert canonicalize_name(req.name) in locked
        assert importlib.metadata.version(req.name) in req.specifier
