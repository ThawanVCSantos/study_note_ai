class LLMGenerationError(Exception):
    """Erro ao gerar ou interpretar resposta do LLM."""

    def __init__(self, message: str) -> None:
        self.message = message
        super().__init__(message)
