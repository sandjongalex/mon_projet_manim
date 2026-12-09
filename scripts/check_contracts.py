"""Check the official registry, examples, relationships and generated artifacts."""

import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))

from engine.core.contracts import list_contracts, load_contract  # noqa: E402
from engine.core.contracts.errors import ContractError  # noqa: E402
from engine.core.contracts.registry import reference_registry  # noqa: E402
from engine.core.contracts.semantic_validator import validate_project_bundle  # noqa: E402


def main() -> int:
    reference_registry()
    for mode in ("silent", "music_only", "narrated"):
        try:
            documents = {
                name: load_contract(ROOT / "contracts" / "examples" / mode / f"{name}.json", name)
                for name in list_contracts()
            }
        except ContractError as exc:
            print(exc)
            return 1
        report = validate_project_bundle(documents)
        if not report.is_valid:
            for issue in report.errors:
                print(issue.contract_name, issue.json_pointer, issue.error_code)
            return 1
        print(f"{mode}: {len(documents)} contracts valid")
    return subprocess.run(
        [sys.executable, str(ROOT / "scripts" / "generate_contracts.py"), "--check"],
        cwd=ROOT,
        check=False,
    ).returncode


if __name__ == "__main__":
    raise SystemExit(main())
