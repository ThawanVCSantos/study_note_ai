from src.core.ai.client.llm_client import LLMClient
from src.domains.artifact.enums.artifact_type import ArtifactType
from src.domains.artifact.schemas.content.summary_content import SummaryContent
from src.domains.generation.generators.artifact_generator import ArtifactGenerator
from src.domains.generation.prompts.artifact_prompts import (
    SUMMARY_SYSTEM_PROMPT,
    SUMMARY_TASK_PROMPT,
)
from src.domains.generation.schemas.generation_context import GenerationContext


class SummaryGenerator(ArtifactGenerator):
    artifact_type = ArtifactType.SUMMARY

    def __init__(self, llm_client: LLMClient) -> None:
        super().__init__(llm_client)

    def generate(self, context: GenerationContext) -> SummaryContent:
        return self._generate_from_source(
            context,
            SummaryContent,
            SUMMARY_TASK_PROMPT,
            SUMMARY_SYSTEM_PROMPT,
        )
