from src.core.ai.client.llm_client import LLMClient
from src.domains.artifact.enums.artifact_type import ArtifactType
from src.domains.artifact.schemas.content.simplification_content import SimplificationContent
from src.domains.generation.generators.artifact_generator import ArtifactGenerator
from src.domains.generation.prompts.artifact_prompts import (
    SIMPLIFICATION_SYSTEM_PROMPT,
    SIMPLIFICATION_TASK_PROMPT,
)
from src.domains.generation.schemas.generation_context import GenerationContext


class SimplificationGenerator(ArtifactGenerator):
    artifact_type = ArtifactType.SIMPLIFICATION

    def __init__(self, llm_client: LLMClient) -> None:
        super().__init__(llm_client)

    def generate(self, context: GenerationContext) -> SimplificationContent:
        return self._generate_from_source(
            context,
            SimplificationContent,
            SIMPLIFICATION_TASK_PROMPT,
            SIMPLIFICATION_SYSTEM_PROMPT,
        )
