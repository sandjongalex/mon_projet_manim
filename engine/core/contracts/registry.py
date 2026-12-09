"""Read official schemas from the repository; never retrieve remote references."""

from pathlib import Path
from typing import Any

from jsonschema import Draft202012Validator  # type: ignore[import-untyped]
from referencing import Registry, Resource

from .errors import ContractNotFoundError, Issue, UnsupportedSchemaVersionError
from .loader import read_json

ROOT = Path(__file__).resolve().parents[3] / "contracts"


def _index() -> dict[str, Any]:
    return read_json(ROOT / "registry.json", "registry")


def list_contracts() -> tuple[str, ...]:
    return tuple(sorted(_index()["contracts"]))


def get_supported_versions(contract_name: str) -> tuple[str, ...]:
    entry = _index()["contracts"].get(contract_name)
    if entry is None:
        raise ContractNotFoundError(
            Issue("UNKNOWN_CONTRACT", contract_name, None, "", "Unknown contract")
        )
    return (entry["version"],)


def _read_schema(relative: str) -> dict[str, Any]:
    path = (ROOT / relative).resolve()
    if not path.is_relative_to(ROOT.resolve()):
        raise ValueError("Schema path outside contract root")
    schema = read_json(path, "schema")
    Draft202012Validator.check_schema(schema)
    return schema


def get_schema(contract_name: str, schema_version: str) -> dict[str, Any]:
    versions = get_supported_versions(contract_name)
    if schema_version not in versions:
        raise UnsupportedSchemaVersionError(
            Issue(
                "UNSUPPORTED_SCHEMA_VERSION",
                contract_name,
                schema_version,
                "/schema_version",
                "Supported versions: " + ", ".join(versions),
            )
        )
    return _read_schema(_index()["contracts"][contract_name]["schema"])


def reference_registry() -> Registry[Any]:
    schemas = [
        get_schema(name, get_supported_versions(name)[0]) for name in list_contracts()
    ]
    schemas.append(_read_schema(_index()["shared_schema"]))
    ids = [schema["$id"] for schema in schemas]
    if len(ids) != len(set(ids)):
        raise ValueError("Duplicate schema identifier")
    return Registry().with_resources(
        (schema["$id"], Resource.from_contents(schema)) for schema in schemas
    )
