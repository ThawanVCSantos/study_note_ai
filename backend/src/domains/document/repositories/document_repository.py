from uuid import UUID

from sqlalchemy.orm import Session

from src.core.database.repositories.base_repository import BaseRepository
from src.domains.document.models.document import Document


class DocumentRepository(BaseRepository[Document, UUID]):
    def __init__(self, session: Session):
        super().__init__(session, Document, UUID)
