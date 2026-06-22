from src.core.ai.client.llm_client import LLMClient
from src.domains.artifact.enums.artifact_type import ArtifactType
from src.domains.artifact.schemas.content.quiz_content import QuizContent
from src.domains.generation.generators.artifact_generator import ArtifactGenerator
from src.domains.generation.prompts.artifact_prompts import (
    QUIZ_SYSTEM_PROMPT,
    QUIZ_TASK_PROMPT,
)
from src.domains.generation.schemas.generation_context import GenerationContext


class QuizGenerator(ArtifactGenerator):
    artifact_type = ArtifactType.QUIZ

    def __init__(self, llm_client: LLMClient) -> None:
        super().__init__(llm_client)

    def generate(self, context: GenerationContext) -> QuizContent:
        return self._generate_from_source(
            context,
            QuizContent,
            QUIZ_TASK_PROMPT,
            QUIZ_SYSTEM_PROMPT,
        )
