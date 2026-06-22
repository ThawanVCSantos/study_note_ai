import asyncio
from uuid import UUID

from src.core.realtime.connection_manager import ConnectionManager
from src.core.realtime.messages import GenerationUpdatedMessage, GenerationUpdatedPayload
from src.domains.generation.enums.generation_status import GenerationStatus


class RealtimePublisher:
    def __init__(
        self,
        connection_manager: ConnectionManager,
        event_loop: asyncio.AbstractEventLoop,
    ) -> None:
        self.connection_manager = connection_manager
        self.event_loop = event_loop

    def publish_generation_updated(
        self,
        workspace_id: UUID,
        generation_id: UUID,
        status: GenerationStatus,
    ) -> None:
        message = GenerationUpdatedMessage(payload=GenerationUpdatedPayload(id=generation_id, status=status))
        payload = message.model_dump(mode="json")

        asyncio.run_coroutine_threadsafe(
            self.connection_manager.broadcast(workspace_id, payload),
            self.event_loop,
        )
