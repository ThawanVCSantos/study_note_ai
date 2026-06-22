from sqlalchemy.orm import Session

from src.core.document_processing.registry import ParserRegistry
from src.core.storage.file_manager import FileManager
from src.domains.document.enums.document_processing_status import DocumentProcessingStatus
from src.domains.document.models.document import Document
from src.domains.document.repositories.document_repository import DocumentRepository


class DocumentProcessingService:
    def __init__(
        self,
        session: Session,
        document_repository: DocumentRepository,
        file_manager: FileManager,
        parser_registry: ParserRegistry,
    ):
        self.session = session
        self.document_repository = document_repository
        self.file_manager = file_manager
        self.parser_registry = parser_registry

    def process(self, document: Document) -> Document:
        try:
            document.processing_status = DocumentProcessingStatus.RUNNING
            self.document_repository.save(document)

            file_path = self.file_manager.resolve(document.path)

            parser = self.parser_registry.get_parser(file_path.suffix)
            parsed_document = parser.parse(file_path)

            if len(parsed_document.blocks) == 0:
                raise ValueError("No blocks found in the document")

            # TODO: TEMPORÁRIO ENQUANTO NÃO HOUVER CHUNKING
            document.content = parsed_document.blocks[0].content

            document.processing_status = DocumentProcessingStatus.COMPLETED
            document.processing_error = None

        except Exception as exc:
            document.processing_status = DocumentProcessingStatus.FAILED
            document.processing_error = str(exc)
            raise

        finally:
            self.document_repository.save(document)

        return document
