"""Lossless serialization through authoritative schema validation."""

import json
from typing import Any

from .errors import ContractSchemaValidationError
from .models import MODELS, ContractModel
from .schema_validator import validate_contract


def to_model(name: str, document: dict[str, Any]) -> ContractModel:
    report = validate_contract(name, document)
    if report.errors:
        raise ContractSchemaValidationError(report.errors[0])
    return MODELS[name].model_validate(document)


def to_json(model: ContractModel) -> str:
    document = model.model_dump(mode="json", exclude_unset=True)
    report = validate_contract(model.contract_name, document)
    if report.errors:
        raise ContractSchemaValidationError(report.errors[0])
    return json.dumps(document, ensure_ascii=False, allow_nan=False, sort_keys=True)
