from src.core.ai.client.llm_client import LLMClient
from src.domains.artifact.enums.artifact_type import ArtifactType
from src.domains.artifact.schemas.content.artifact_theme_normalizer import (
    normalize_flash_card_content_data,
)
from src.domains.artifact.schemas.content.flash_card_content import FlashCardContent
from src.domains.generation.generators.artifact_generator import ArtifactGenerator
from src.domains.generation.prompts.artifact_prompts import (
    FLASH_CARD_SYSTEM_PROMPT,
    FLASH_CARD_TASK_PROMPT,
)
from src.domains.generation.schemas.generation_context import GenerationContext


class FlashCardGenerator(ArtifactGenerator):
    artifact_type = ArtifactType.FLASH_CARD

    def __init__(self, llm_client: LLMClient) -> None:
        super().__init__(llm_client)

    def generate(self, context: GenerationContext) -> FlashCardContent:
        return self._generate_from_source(
            context,
            FlashCardContent,
            FLASH_CARD_TASK_PROMPT,
            FLASH_CARD_SYSTEM_PROMPT,
            data_normalizer=normalize_flash_card_content_data,
        )
