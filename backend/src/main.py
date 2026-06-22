import asyncio
import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI

import src.core.database.models  # noqa: F401 — registra modelos no metadata do SQLAlchemy
from src.api.router import api_router
from src.core.exceptions import register_exception_handlers
from src.core.realtime import ConnectionManager, RealtimePublisher

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s %(levelname)s [%(name)s] %(message)s",
)
logging.getLogger("sqlalchemy.engine").setLevel(logging.WARNING)
logging.getLogger("httpx").setLevel(logging.WARNING)
logging.getLogger("google_genai").setLevel(logging.WARNING)
logging.getLogger("google.genai").setLevel(logging.WARNING)


@asynccontextmanager
async def lifespan(app: FastAPI):
    connection_manager = ConnectionManager()
    event_loop = asyncio.get_running_loop()

    app.state.connection_manager = connection_manager
    app.state.event_loop = event_loop
    app.state.realtime_publisher = RealtimePublisher(connection_manager, event_loop)

    yield


app = FastAPI(lifespan=lifespan)

register_exception_handlers(app)

app.include_router(api_router)
