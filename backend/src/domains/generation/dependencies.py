from functools import lru_cache

from fastapi import Depends
from sqlalchemy.orm import Session, sessionmaker

from src.core.ai.dependencies import get_llm_client
from src.core.database.session import SessionLocal
from src.core.realtime.dependencies import get_realtime_publisher
from src.core.realtime.publisher import RealtimePublisher
from src.domains.generation.generators.registry import ArtifactGeneratorRegistry
from src.domains.generation.services.generation_runner import GenerationRunner


def get_session_factory() -> sessionmaker[Session]:
    return SessionLocal


@lru_cache
def get_artifact_generator_registry() -> ArtifactGeneratorRegistry:
    return ArtifactGeneratorRegistry(get_llm_client())


def get_generation_runner(
    session_factory: sessionmaker[Session] = Depends(get_session_factory),
    publisher: RealtimePublisher = Depends(get_realtime_publisher),
    generator_registry: ArtifactGeneratorRegistry = Depends(get_artifact_generator_registry),
) -> GenerationRunner:
    return GenerationRunner(session_factory, publisher, generator_registry)
