from functools import lru_cache

from src.core.ai.client.llm_client import LLMClient
from src.core.ai.factories.llm_client_factory import LLMClientFactory
from src.core.config.settings import settings


@lru_cache
def get_llm_client() -> LLMClient:
    return LLMClientFactory.create(settings.ai)
