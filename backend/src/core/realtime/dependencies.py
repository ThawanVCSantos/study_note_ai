from fastapi import Request

from src.core.realtime.publisher import RealtimePublisher


def get_realtime_publisher(request: Request) -> RealtimePublisher:
    return request.app.state.realtime_publisher
