from __future__ import annotations

from typing import TYPE_CHECKING
from uuid import UUID

from sqlalchemy import ForeignKey
from sqlalchemy.orm import Mapped, mapped_column, relationship

from src.core.database.base import Base

if TYPE_CHECKING:
    from src.domains.document.models.document import Document


class GenerationDocument(Base):
    __tablename__ = "generation_document"

    generation_id: Mapped[UUID] = mapped_column(
        ForeignKey("generation.id"),
        primary_key=True,
    )

    document_id: Mapped[UUID] = mapped_column(
        ForeignKey("document.id"),
        primary_key=True,
    )

    document: Mapped[Document] = relationship()
