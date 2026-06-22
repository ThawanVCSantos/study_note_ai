from dataclasses import dataclass

from src.core.document_processing.models.parsed_block import ParsedBlock


@dataclass(slots=True)
class ParsedDocument:
    blocks: list[ParsedBlock]
