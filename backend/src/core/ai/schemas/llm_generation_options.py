from pydantic import BaseModel


class LLMGenerationOptions(BaseModel):
    temperature: float = 0.2
    max_output_tokens: int | None = None
    system_prompt: str | None = None
