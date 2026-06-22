import json
from collections.abc import Callable
from typing import Any, TypeVar

from google import genai
from pydantic import ValidationError

from src.core.ai.client.llm_client import LLMClient
from src.core.ai.exceptions import LLMGenerationError
from src.core.ai.schemas.llm_client_config import LLMClientConfig
from src.core.ai.schemas.llm_generation_options import LLMGenerationOptions
from src.core.ai.utils.retry import call_with_retry
from src.core.ai.utils.structured_example import is_json_schema_echo
from src.core.ai.utils.structured_json import parse_structured_json_response
from src.core.ai.utils.structured_prompt import build_structured_prompt

T = TypeVar("T")


class GeminiLLMClient(LLMClient):
    def __init__(self, config: LLMClientConfig) -> None:
        super().__init__(config)

        self.client = genai.Client(api_key=config.api_key)

    def generate_text(
        self,
        prompt: str,
        options: LLMGenerationOptions | None = None,
    ) -> str:
        options = options or LLMGenerationOptions()

        final_prompt = prompt

        if options.system_prompt:
            final_prompt = f"{options.system_prompt}\n\n{prompt}"

        response = call_with_retry(
            lambda: self.client.models.generate_content(
                model=self.model,
                contents=final_prompt,
                config={
                    "temperature": options.temperature,
                    "max_output_tokens": options.max_output_tokens,
                },
            ),
            description="chamar Gemini generate_content",
        )

        raw_text = response.text

        if not raw_text or not raw_text.strip():
            raise LLMGenerationError("Gemini returned empty response")

        return raw_text

    def generate_structured(
        self,
        prompt: str,
        response_model: type[T],
        options: LLMGenerationOptions | None = None,
        data_normalizer: Callable[[Any], Any] | None = None,
    ) -> T:
        options = options or LLMGenerationOptions()

        structured_prompt = build_structured_prompt(prompt, response_model)

        raw_text = self.generate_text(structured_prompt, options)

        try:
            data = parse_structured_json_response(raw_text)
        except json.JSONDecodeError as exc:
            raise LLMGenerationError("Gemini did not return valid JSON") from exc

        if is_json_schema_echo(data):
            raise LLMGenerationError(
                "Gemini returned JSON Schema instead of data; expected a JSON object with real values"
            )

        if data_normalizer is not None:
            data = data_normalizer(data)

        try:
            return response_model.model_validate(data)
        except ValidationError as exc:
            raise LLMGenerationError("Gemini returned invalid structured output") from exc
