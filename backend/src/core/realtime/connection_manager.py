from collections import defaultdict
from uuid import UUID

from fastapi import WebSocket


class ConnectionManager:
    def __init__(self) -> None:
        self._connections: dict[UUID, set[WebSocket]] = defaultdict(set)

    async def connect(self, workspace_id: UUID, websocket: WebSocket) -> None:
        await websocket.accept()
        self._connections[workspace_id].add(websocket)

    def disconnect(self, workspace_id: UUID, websocket: WebSocket) -> None:
        connections = self._connections.get(workspace_id)

        if connections is None:
            return

        connections.discard(websocket)

        if not connections:
            del self._connections[workspace_id]

    async def broadcast(self, workspace_id: UUID, message: dict) -> None:
        connections = list(self._connections.get(workspace_id, set()))

        for websocket in connections:
            try:
                await websocket.send_json(message)
            except Exception:
                self.disconnect(workspace_id, websocket)
