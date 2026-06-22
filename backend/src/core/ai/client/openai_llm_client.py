import json
from collections.abc import Callable
from typing import Any, TypeVar

from openai import OpenAI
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


class OpenAILLMClient(LLMClient):
    def __init__(self, config: LLMClientConfig) -> None:
        super().__init__(config)

        client_kwargs: dict[str, str] = {
            "api_key": config.api_key,
        }

        if config.base_url:
            client_kwargs["base_url"] = config.base_url

        self.client = OpenAI(**client_kwargs)

    def generate_text(
        self,
        prompt: str,
        options: LLMGenerationOptions | None = None,
    ) -> str:
        options = options or LLMGenerationOptions()

        input_parts: list[dict] = []

        if options.system_prompt:
            input_parts.append(
                {
                    "role": "system",
                    "content": [{"type": "text", "text": options.system_prompt}],
                }
            )

        input_parts.append(
            {
                "role": "user",
                "content": [{"type": "text", "text": prompt}],
            }
        )

        response = call_with_retry(
            lambda: self.client.responses.create(
                model=self.model,
                input=input_parts,
                temperature=options.temperature,
                max_output_tokens=options.max_output_tokens,
            ),
            description="chamar OpenAI responses.create",
        )

        raw_text = response.output_text

        if not raw_text or not raw_text.strip():
            raise LLMGenerationError("OpenAI returned empty response")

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
            raise LLMGenerationError("OpenAI did not return valid JSON") from exc

        if is_json_schema_echo(data):
            raise LLMGenerationError(
                "OpenAI returned JSON Schema instead of data; expected a JSON object with real values"
            )

        if data_normalizer is not None:
            data = data_normalizer(data)

        try:
            return response_model.model_validate(data)
        except ValidationError as exc:
            raise LLMGenerationError("OpenAI returned invalid structured output") from exc
