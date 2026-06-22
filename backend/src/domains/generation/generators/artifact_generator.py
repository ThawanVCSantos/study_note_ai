from abc import ABC, abstractmethod
from collections.abc import Callable
from typing import Any, TypeVar

from pydantic import BaseModel

from src.core.ai.client.llm_client import LLMClient
from src.core.ai.schemas.llm_generation_options import LLMGenerationOptions
from src.domains.artifact.enums.artifact_type import ArtifactType
from src.domains.generation.schemas.generation_context import GenerationContext

T = TypeVar("T", bound=BaseModel)


class ArtifactGenerator(ABC):
    artifact_type: ArtifactType

    def __init__(self, llm_client: LLMClient) -> None:
        self.llm_client = llm_client

    @abstractmethod
    def generate(self, context: GenerationContext) -> BaseModel:
        pass

    def _generate_from_source(
        self,
        context: GenerationContext,
        response_model: type[T],
        task_prompt: str,
        system_prompt: str,
        data_normalizer: Callable[[Any], Any] | None = None,
    ) -> T:
        prompt = f"{task_prompt}\n\nConteúdo fonte:\n{context.combined_source_text()}"

        return self.llm_client.generate_structured(
            prompt,
            response_model,
            LLMGenerationOptions(system_prompt=system_prompt),
            data_normalizer=data_normalizer,
        )
