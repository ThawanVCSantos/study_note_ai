from datetime import datetime
from uuid import UUID, uuid4

from sqlalchemy import DateTime, Enum, String, Text, func
from sqlalchemy.orm import Mapped, mapped_column

from src.core.database.base import Base
from src.domains.document.enums.document_processing_status import DocumentProcessingStatus


class Document(Base):
    __tablename__ = "document"

    id: Mapped[UUID] = mapped_column(
        primary_key=True,
        default=uuid4,
    )

    original_name: Mapped[str] = mapped_column(String(100), nullable=False)

    storage_name: Mapped[str] = mapped_column(String(100), nullable=False)

    path: Mapped[str] = mapped_column(String(255), nullable=False)

    # TODO: Temporário enquanto não houver chunking
    content: Mapped[str | None] = mapped_column(Text, nullable=True)

    processing_status: Mapped[DocumentProcessingStatus] = mapped_column(
        Enum(DocumentProcessingStatus, name="document_processing_status"),
        default=DocumentProcessingStatus.NOT_PROCESSED,
        nullable=False,
    )

    processing_error: Mapped[str | None] = mapped_column(Text, nullable=True)

    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), nullable=False)

    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False
    )
