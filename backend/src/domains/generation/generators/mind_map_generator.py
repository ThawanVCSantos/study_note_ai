from src.core.ai.client.llm_client import LLMClient
from src.domains.artifact.enums.artifact_type import ArtifactType
from src.domains.artifact.schemas.content.artifact_theme_normalizer import (
    normalize_mind_map_content_data,
)
from src.domains.artifact.schemas.content.mind_map_content import MindMapContent
from src.domains.generation.generators.artifact_generator import ArtifactGenerator
from src.domains.generation.prompts.artifact_prompts import (
    MIND_MAP_SYSTEM_PROMPT,
    MIND_MAP_TASK_PROMPT,
)
from src.domains.generation.schemas.generation_context import GenerationContext


class MindMapGenerator(ArtifactGenerator):
    artifact_type = ArtifactType.MIND_MAP

    def __init__(self, llm_client: LLMClient) -> None:
        super().__init__(llm_client)

    def generate(self, context: GenerationContext) -> MindMapContent:
        return self._generate_from_source(
            context,
            MindMapContent,
            MIND_MAP_TASK_PROMPT,
            MIND_MAP_SYSTEM_PROMPT,
            data_normalizer=normalize_mind_map_content_data,
        )
