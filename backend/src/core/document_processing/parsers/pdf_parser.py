from pathlib import Path

from pypdf import PdfReader

from src.core.document_processing.document_parser import DocumentParser
from src.core.document_processing.enums.block_type import BlockType
from src.core.document_processing.models.parsed_block import ParsedBlock
from src.core.document_processing.models.parsed_document import ParsedDocument


class PdfParser(DocumentParser):
    def parse(self, file_path: Path) -> ParsedDocument:
        reader = PdfReader(str(file_path))

        pages: list[str] = []

        for page in reader.pages:
            page_text = page.extract_text() or ""
            pages.append(page_text)

        text = "\n\n".join(pages).strip()

        return ParsedDocument(blocks=[ParsedBlock(type=BlockType.TEXT, content=text, order=0)])
