from pydantic import BaseModel

from src.core.ai.utils.structured_example import model_to_example_json


def build_structured_prompt(prompt: str, response_model: type[BaseModel]) -> str:
    example_json = model_to_example_json(response_model)

    return f"""
Retorne SOMENTE um JSON válido com DADOS reais, sem markdown, sem explicações, sem texto adicional.

NÃO retorne JSON Schema. Não inclua campos como "properties", "type", "required" ou "title".

Use este formato como referência (substitua os valores pelos dados reais da tarefa):
{example_json}

Conteúdo da tarefa:
{prompt}
""".strip()
