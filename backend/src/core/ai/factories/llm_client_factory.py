from src.core.ai.client.gemini_llm_client import GeminiLLMClient
from src.core.ai.client.llm_client import LLMClient
from src.core.ai.client.openai_llm_client import OpenAILLMClient
from src.core.ai.enums.ai_provider import AIProvider
from src.core.ai.schemas.llm_client_config import LLMClientConfig
from src.core.config.ai import AISettings


class LLMClientFactory:
    _providers = {
        AIProvider.GEMINI: GeminiLLMClient,
        AIProvider.OPENAI: OpenAILLMClient,
    }

    @classmethod
    def create(cls, settings: AISettings) -> LLMClient:
        provider_enum = AIProvider(settings.provider)

        client_class = cls._providers.get(provider_enum)

        if not client_class:
            raise ValueError(f"Provedor {provider_enum} não suportado.")

        config = LLMClientConfig(
            model=settings.model,
            api_key=settings.api_key,
        )

        return client_class(config=config)
