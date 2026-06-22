from pathlib import Path

from docx import Document as DocxDocument

from src.core.document_processing.document_parser import DocumentParser
from src.core.document_processing.enums.block_type import BlockType
from src.core.document_processing.models.parsed_block import ParsedBlock
from src.core.document_processing.models.parsed_document import ParsedDocument


class DocxParser(DocumentParser):
    def parse(self, file_path: Path) -> ParsedDocument:
        document = DocxDocument(str(file_path))

        paragraphs = [paragraph.text.strip() for paragraph in document.paragraphs if paragraph.text.strip()]

        text = "\n".join(paragraphs)

        return ParsedDocument(blocks=[ParsedBlock(type=BlockType.TEXT, content=text, order=0)])
