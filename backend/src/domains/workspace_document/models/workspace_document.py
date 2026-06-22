from __future__ import annotations

from datetime import datetime
from typing import TYPE_CHECKING
from uuid import UUID, uuid4

from sqlalchemy import DateTime, ForeignKey, UniqueConstraint, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from src.core.database.base import Base

if TYPE_CHECKING:
    from src.domains.document.models.document import Document


class WorkspaceDocument(Base):
    __tablename__ = "workspace_document"

    __table_args__ = (UniqueConstraint("workspace_id", "document_id", name="uq_workspace_document"),)

    id: Mapped[UUID] = mapped_column(
        primary_key=True,
        default=uuid4,
    )

    workspace_id: Mapped[UUID] = mapped_column(ForeignKey("workspace.id"), nullable=False)

    document_id: Mapped[UUID] = mapped_column(ForeignKey("document.id"), nullable=False)

    attached_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), nullable=False)

    detached_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True),
    )

    document: Mapped[Document] = relationship()
