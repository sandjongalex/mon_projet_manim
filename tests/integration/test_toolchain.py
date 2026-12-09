import json
import os
import shutil
import subprocess
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parents[2]
JS = ROOT / "remotion_engine"
pytestmark = pytest.mark.integration


def test_node_toolchain() -> None:
    node = os.environ.get("ALEXTECH_NODE_PATH") or shutil.which("node")
    assert node, "Node.js missing"
    version = subprocess.check_output([node, "--version"], text=True, timeout=30)
    assert version.strip().split(".")[0] in {"v24", "v26"}
    package = json.loads((JS / "package.json").read_text(encoding="utf-8"))
    lock = json.loads((JS / "package-lock.json").read_text(encoding="utf-8"))
    assert lock["packages"][""]["dependencies"] == package["dependencies"]
    assert lock["packages"][""]["devDependencies"] == package["devDependencies"]
    for name, expected in package["dependencies"].items():
        if name == "remotion" or name.startswith("@remotion/"):
            installed = JS / "node_modules" / name / "package.json"
            assert json.loads(installed.read_text(encoding="utf-8"))["version"] == expected
    npm = os.environ.get("ALEXTECH_NPM_PATH") or shutil.which(
        "npm.cmd" if os.name == "nt" else "npm"
    )
    assert npm, "npm missing"
    subprocess.run([npm, "--version"], check=True, timeout=30)
    config = json.loads((JS / "tsconfig.json").read_text(encoding="utf-8"))
    assert config["compilerOptions"]["strict"] is True


def test_architecture() -> None:
    for name in (
        "core",
        "project_manager",
        "script",
        "audio",
        "media",
        "animation",
        "captions",
        "video",
        "quality",
    ):
        assert (ROOT / "engine" / name / "__init__.py").is_file()
    for name in ("contracts/schemas", "contracts/examples", "manim_engine", "remotion_engine"):
        assert (ROOT / name).is_dir()
