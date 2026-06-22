from src.core.document_processing.document_parser import DocumentParser
from src.core.document_processing.parsers.docx_parser import DocxParser
from src.core.document_processing.parsers.html_parser import HtmlParser
from src.core.document_processing.parsers.odt_parser import OdtParser
from src.core.document_processing.parsers.pdf_parser import PdfParser
from src.core.document_processing.parsers.text_parser import TextParser


class ParserRegistry:
    _parsers = {
        ".pdf": PdfParser(),
        ".docx": DocxParser(),
        ".odt": OdtParser(),
        ".html": HtmlParser(),
        ".txt": TextParser(),
        ".md": TextParser(),
    }

    @classmethod
    def get_parser(cls, extension: str) -> DocumentParser:
        return cls._parsers.get(extension)
