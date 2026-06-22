from pathlib import Path

from bs4 import BeautifulSoup

from src.core.document_processing.document_parser import DocumentParser
from src.core.document_processing.enums.block_type import BlockType
from src.core.document_processing.models.parsed_block import ParsedBlock
from src.core.document_processing.models.parsed_document import ParsedDocument


class HtmlParser(DocumentParser):
    def parse(self, file_path: Path) -> ParsedDocument:
        html = file_path.read_text(encoding="utf-8")
        soup = BeautifulSoup(html, "html.parser")

        for tag_name in ["script", "style", "noscript"]:
            for tag in soup.find_all(tag_name):
                tag.decompose()

        root = soup.find("main") or soup.find("body") or soup

        for tag_name in ["header", "footer", "nav", "aside"]:
            for tag in root.find_all(tag_name):
                tag.decompose()

        text = root.get_text(separator="\n", strip=True)

        return ParsedDocument(blocks=[ParsedBlock(type=BlockType.TEXT, content=text, order=0)])
