from pathlib import Path
from uuid import uuid4

from fastapi import UploadFile
from sqlalchemy.orm import Session

from src.api.adapters.file_spec_factory import FileSpecFactory
from src.core.storage.enums.storage_directory import StorageDirectory
from src.core.storage.file_manager import FileManager
from src.domains.document.models.document import Document
from src.domains.document.repositories.document_repository import DocumentRepository


class DocumentService:
    def __init__(self, session: Session, repository: DocumentRepository, file_manager: FileManager):
        self.session = session
        self.repository = repository
        self.file_manager = file_manager

    async def create(self, upload_file: UploadFile) -> Document:
        document_id = uuid4()
        file_spec = await FileSpecFactory.from_upload(upload_file, document_id, StorageDirectory.DOCUMENTS.value)

        stored_name = self.file_manager.save(file_spec)

        path = Path(file_spec.directory) / stored_name

        document = Document(
            id=document_id,
            original_name=upload_file.filename,
            storage_name=stored_name,
            path=path.as_posix(),
        )

        return self.repository.save(document)

    def create_from_bytes(self, content: bytes, original_name: str) -> Document:
        document_id = uuid4()
        file_spec = FileSpecFactory.from_bytes(
            content,
            original_name,
            document_id,
            StorageDirectory.DOCUMENTS.value,
        )

        stored_name = self.file_manager.save(file_spec)

        path = Path(file_spec.directory) / stored_name

        document = Document(
            id=document_id,
            original_name=original_name,
            storage_name=stored_name,
            path=path.as_posix(),
        )

        return self.repository.save(document)
