"""Structured errors without leaking document values or absolute paths."""

from dataclasses import dataclass, field


@dataclass(frozen=True)
class Issue:
    error_code: str
    contract_name: str
    schema_version: str | None
    json_pointer: str
    message: str


@dataclass
class ValidationReport:
    contract_name: str
    schema_version: str | None
    errors: list[Issue] = field(default_factory=list)
    warnings: list[Issue] = field(default_factory=list)

    @property
    def is_valid(self) -> bool:
        return not self.errors


class ContractError(ValueError):
    def __init__(self, issue: Issue) -> None:
        self.issue = issue
        super().__init__(f"{issue.error_code}: {issue.message}")


class ContractLoadError(ContractError):
    pass


class ContractNotFoundError(ContractError):
    pass


class UnsupportedSchemaVersionError(ContractError):
    pass


class ContractSchemaValidationError(ContractError):
    pass


class ContractSemanticValidationError(ContractError):
    pass
