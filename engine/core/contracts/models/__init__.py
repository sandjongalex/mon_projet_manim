"""Models derived at import time from official JSON Schema definitions."""

from types import GenericAlias
from typing import Any, ClassVar

from pydantic import BaseModel, ConfigDict, create_model, model_validator

from ..registry import get_schema, get_supported_versions, reference_registry
from ..schema_validator import validate_contract


class ContractModel(BaseModel):
    model_config = ConfigDict(strict=True, extra="forbid")
    contract_name: ClassVar[str]

    @model_validator(mode="before")
    @classmethod
    def check_schema(cls, value: Any) -> Any:
        if not isinstance(value, dict):
            raise ValueError("Contract must be an object")
        report = validate_contract(cls.contract_name, value)
        if report.errors:
            issue = report.errors[0]
            raise ValueError(f"{issue.error_code} at {issue.json_pointer}")
        return value


def _annotation(schema: dict[str, Any], name: str) -> Any:
    if "$ref" in schema:
        resolved = reference_registry().resolver().lookup(schema["$ref"]).contents
        return _annotation(resolved, name)
    kind = schema.get("type")
    if kind == "integer":
        return int | float
    if kind == "number":
        return int | float
    if kind == "string" or isinstance(schema.get("const"), str):
        return str
    if kind == "boolean":
        return bool
    if kind == "array":
        return GenericAlias(list, _annotation(schema["items"], name + "Item"))
    if kind == "object":
        return create_model(
            name, __config__=ConfigDict(strict=True, extra="forbid"), **_fields(schema, name)
        )
    if "enum" in schema and all(isinstance(v, str) for v in schema["enum"]):
        return str
    raise ValueError("Unsupported schema type")


def _fields(schema: dict[str, Any], class_name: str) -> dict[str, Any]:
    required = set(schema.get("required", []))
    fields: dict[str, Any] = {}
    for key, definition in schema["properties"].items():
        field_name = class_name + "".join(part.title() for part in key.split("_"))
        annotation = _annotation(definition, field_name)
        fields[key] = (annotation, ...) if key in required else (annotation | None, None)
    return fields


def _model(name: str, class_name: str) -> type[ContractModel]:
    schema = get_schema(name, get_supported_versions(name)[0])
    base = type(class_name + "Base", (ContractModel,), {"contract_name": name})
    return create_model(class_name, __base__=base, **_fields(schema, class_name))


ProjectConfig = _model("project", "ProjectConfig")
ScriptDocument = _model("script", "ScriptDocument")
TimelineDocument = _model("timeline", "TimelineDocument")
MediaManifest = _model("media_manifest", "MediaManifest")
AnimationManifest = _model("animation_manifest", "AnimationManifest")
CaptionsDocument = _model("captions", "CaptionsDocument")
RenderManifest = _model("render_manifest", "RenderManifest")
QualityControlReport = _model("qc_report", "QualityControlReport")

MODELS = {
    model.contract_name: model
    for model in (
        ProjectConfig,
        ScriptDocument,
        TimelineDocument,
        MediaManifest,
        AnimationManifest,
        CaptionsDocument,
        RenderManifest,
        QualityControlReport,
    )
}
