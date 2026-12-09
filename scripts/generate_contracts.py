"""Generate or check TypeScript contract artifacts."""

import argparse
import shutil
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true")
    args = parser.parse_args()
    node = shutil.which("node")
    if node is None:
        parser.error("Node.js is required")
    command = [node, "scripts/generate-types.mjs"]
    if args.check:
        command.append("--check")
    return subprocess.run(command, cwd=ROOT / "remotion_engine", check=False).returncode


if __name__ == "__main__":
    raise SystemExit(main())
