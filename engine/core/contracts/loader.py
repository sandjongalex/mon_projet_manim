"""Strict, bounded UTF-8 JSON loading."""

import json
import math
from pathlib import Path
from typing import Any

from .errors import ContractLoadError, ContractSchemaValidationError, Issue

MAX_BYTES = 8 * 1024 * 1024
MAX_DEPTH = 64


def read_json(path: Path, contract_name: str) -> dict[str, Any]:
    def error(code: str, message: str) -> ContractLoadError:
        return ContractLoadError(Issue(code, contract_name, None, "", message))

    def pairs(items: list[tuple[str, Any]]) -> dict[str, Any]:
        result: dict[str, Any] = {}
        for key, value in items:
            if key in result:
                raise error("DUPLICATE_JSON_KEY", "Duplicate object key")
            result[key] = value
        return result

    def reject_constant(value: str) -> Any:
        raise error("INVALID_JSON", "Non-finite number")

    def finite_float(value: str) -> float:
        number = float(value)
        if not math.isfinite(number):
            raise error("INVALID_JSON", "Non-finite number")
        return number

    try:
        with path.open("rb") as stream:
            raw = stream.read(MAX_BYTES + 1)
        if len(raw) > MAX_BYTES:
            raise error("SIZE_LIMIT", "JSON exceeds size limit")
        data = json.loads(
            raw.decode("utf-8"),
            object_pairs_hook=pairs,
            parse_constant=reject_constant,
            parse_float=finite_float,
        )
    except FileNotFoundError:
        raise error("FILE_NOT_FOUND", "JSON file missing") from None
    except OSError:
        raise error("FILE_UNREADABLE", "JSON file unreadable") from None
    except (UnicodeError, json.JSONDecodeError, RecursionError):
        raise error("INVALID_JSON", "Invalid UTF-8 JSON or excessive nesting") from None
    if not isinstance(data, dict):
        raise error("INVALID_JSON", "Root must be an object")
    stack = [(data, 1)]
    while stack:
        value, depth = stack.pop()
        if depth > MAX_DEPTH:
            raise error("DEPTH_LIMIT", "JSON exceeds nesting limit")
        if isinstance(value, dict):
            stack.extend((child, depth + 1) for child in value.values())
        elif isinstance(value, list):
            stack.extend((child, depth + 1) for child in value)
    return data


def load_contract(path: Path, contract_name: str) -> dict[str, Any]:
    from .schema_validator import validate_contract

    data = read_json(path, contract_name)
    report = validate_contract(contract_name, data)
    if report.errors:
        raise ContractSchemaValidationError(report.errors[0])
    return data
