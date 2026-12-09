"""Authoritative JSON Schema validation."""

from typing import Any

from jsonschema import Draft202012Validator, FormatChecker  # type: ignore[import-untyped]

from .errors import ContractError, Issue, ValidationReport
from .registry import get_schema, reference_registry


def validate_contract(contract_name: str, document: dict[str, Any]) -> ValidationReport:
    raw_version = document.get("schema_version")
    version = raw_version if isinstance(raw_version, str) else None
    report = ValidationReport(contract_name, version)
    if version is None:
        report.errors.append(
            Issue(
                "MISSING_REQUIRED_FIELD" if raw_version is None else "INVALID_FIELD_TYPE",
                contract_name,
                None,
                "/schema_version",
                "A schema version string is required",
            )
        )
        return report
    try:
        schema = get_schema(contract_name, version)
    except ContractError as exc:
        report.errors.append(exc.issue)
        return report
    validator = Draft202012Validator(
        schema, registry=reference_registry(), format_checker=FormatChecker()
    )
    codes = {
        "required": "MISSING_REQUIRED_FIELD",
        "type": "INVALID_FIELD_TYPE",
        "additionalProperties": "UNKNOWN_PROPERTY",
    }
    for error in sorted(validator.iter_errors(document), key=lambda e: e.json_path):
        pointer = "".join(
            "/" + str(part).replace("~", "~0").replace("/", "~1")
            for part in error.absolute_path
        )
        report.errors.append(
            Issue(
                codes.get(error.validator, "SCHEMA_CONSTRAINT"),
                contract_name,
                version,
                pointer,
                f"Constraint failed: {error.validator}",
            )
        )
    return report
