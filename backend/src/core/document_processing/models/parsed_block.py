from dataclasses import dataclass

from src.core.document_processing.enums.block_type import BlockType


@dataclass(slots=True)
class ParsedBlock:
    type: BlockType
    content: str
    order: int
