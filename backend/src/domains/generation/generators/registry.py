from src.core.ai.client.llm_client import LLMClient
from src.domains.artifact.enums.artifact_type import ArtifactType
from src.domains.generation.generators.artifact_generator import ArtifactGenerator
from src.domains.generation.generators.flash_card_generator import FlashCardGenerator
from src.domains.generation.generators.mind_map_generator import MindMapGenerator
from src.domains.generation.generators.quiz_generator import QuizGenerator
from src.domains.generation.generators.simplification_generator import SimplificationGenerator
from src.domains.generation.generators.summary_generator import SummaryGenerator


class ArtifactGeneratorRegistry:
    def __init__(self, llm_client: LLMClient) -> None:
        self._generators: dict[ArtifactType, ArtifactGenerator] = {
            ArtifactType.SUMMARY: SummaryGenerator(llm_client),
            ArtifactType.SIMPLIFICATION: SimplificationGenerator(llm_client),
            ArtifactType.FLASH_CARD: FlashCardGenerator(llm_client),
            ArtifactType.QUIZ: QuizGenerator(llm_client),
            ArtifactType.MIND_MAP: MindMapGenerator(llm_client),
        }

    def get(self, artifact_type: ArtifactType) -> ArtifactGenerator:
        generator = self._generators.get(artifact_type)

        if generator is None:
            raise ValueError(f"Gerador não encontrado para o tipo {artifact_type}.")

        return generator
