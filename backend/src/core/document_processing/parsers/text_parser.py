from pathlib import Path

from src.core.document_processing.document_parser import DocumentParser
from src.core.document_processing.enums.block_type import BlockType
from src.core.document_processing.models.parsed_block import ParsedBlock
from src.core.document_processing.models.parsed_document import ParsedDocument


class TextParser(DocumentParser):
    def parse(self, file_path: Path) -> ParsedDocument:
        text = file_path.read_text(encoding="utf-8")

        return ParsedDocument(blocks=[ParsedBlock(type=BlockType.TEXT, content=text, order=0)])
