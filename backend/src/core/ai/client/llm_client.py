from abc import ABC, abstractmethod
from collections.abc import Callable
from typing import Any, TypeVar

from src.core.ai.schemas.llm_client_config import LLMClientConfig
from src.core.ai.schemas.llm_generation_options import LLMGenerationOptions

T = TypeVar("T")


class LLMClient(ABC):
    def __init__(self, config: LLMClientConfig) -> None:
        self.config = config

    @property
    def model(self) -> str:
        return self.config.model

    @abstractmethod
    def generate_text(
        self,
        prompt: str,
        options: LLMGenerationOptions | None = None,
    ) -> str:
        pass

    @abstractmethod
    def generate_structured(
        self,
        prompt: str,
        response_model: type[T],
        options: LLMGenerationOptions | None = None,
        data_normalizer: Callable[[Any], Any] | None = None,
    ) -> T:
        pass
