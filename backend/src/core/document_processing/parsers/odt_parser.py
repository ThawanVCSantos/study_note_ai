from pathlib import Path

from odf import text as odf_text
from odf.opendocument import load

from src.core.document_processing.document_parser import DocumentParser
from src.core.document_processing.enums.block_type import BlockType
from src.core.document_processing.models.parsed_block import ParsedBlock
from src.core.document_processing.models.parsed_document import ParsedDocument


class OdtParser(DocumentParser):
    def parse(self, file_path: Path) -> ParsedDocument:
        document = load(str(file_path))

        paragraphs = []

        for paragraph in document.getElementsByType(odf_text.P):
            paragraph_text = "".join(node.data for node in paragraph.childNodes if hasattr(node, "data")).strip()

            if paragraph_text:
                paragraphs.append(paragraph_text)

        text = "\n".join(paragraphs)

        return ParsedDocument(blocks=[ParsedBlock(type=BlockType.TEXT, content=text, order=0)])
