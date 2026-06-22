from __future__ import annotations

from datetime import datetime
from typing import TYPE_CHECKING
from uuid import UUID, uuid4

from sqlalchemy import DateTime, Enum, ForeignKey, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from src.core.database.base import Base
from src.domains.workspace_event.enums.workspace_event_type import WorkspaceEventType

if TYPE_CHECKING:
    from src.domains.generation.models.generation import Generation
    from src.domains.workspace_document.models.workspace_document import WorkspaceDocument


class WorkspaceEvent(Base):
    __tablename__ = "workspace_event"

    id: Mapped[UUID] = mapped_column(
        primary_key=True,
        default=uuid4,
    )

    workspace_id: Mapped[UUID] = mapped_column(ForeignKey("workspace.id"), nullable=False)

    workspace_document_id: Mapped[UUID | None] = mapped_column(
        ForeignKey("workspace_document.id"),
    )

    generation_id: Mapped[UUID | None] = mapped_column(
        ForeignKey("generation.id"),
    )

    type: Mapped[WorkspaceEventType] = mapped_column(
        Enum(WorkspaceEventType, name="workspace_event_type"), nullable=False
    )

    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), nullable=False)

    worspace_document: Mapped[WorkspaceDocument] = relationship()

    generation: Mapped[Generation] = relationship()
