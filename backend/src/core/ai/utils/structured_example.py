import json
from typing import Any, Union, get_args, get_origin

from pydantic import BaseModel


def is_json_schema_echo(data: Any) -> bool:
    if not isinstance(data, dict):
        return False

    schema_keys = {"properties", "type", "required", "title", "$defs", "description"}
    data_keys = set(data.keys())

    return "properties" in data and "type" in data and data_keys.issubset(schema_keys)


def model_to_example_json(model: type[BaseModel]) -> str:
    return json.dumps(_example_object(model), ensure_ascii=False, indent=2)


def _example_object(model: type[BaseModel]) -> dict[str, Any]:
    return {name: _example_value(field.annotation, name) for name, field in model.model_fields.items()}


def _example_value(annotation: Any, field_name: str) -> Any:
    if isinstance(annotation, type) and issubclass(annotation, BaseModel):
        return _example_object(annotation)

    origin = get_origin(annotation)

    if origin is Union:
        args = [arg for arg in get_args(annotation) if arg is not type(None)]
        return _example_value(args[0], field_name) if args else None

    if origin is list:
        item_type = get_args(annotation)[0]
        return [_example_value(item_type, field_name)]

    if annotation is str:
        return _string_placeholder(field_name)

    if annotation is int:
        return 0

    if annotation is bool:
        return False

    return None


def _string_placeholder(field_name: str) -> str:
    placeholders = {
        "text": "Conteúdo gerado aqui...",
        "front": "Pergunta ou conceito",
        "back": "Resposta ou explicação",
        "question": "Enunciado da questão",
        "label": "Rótulo do nó",
        "root": "root",
        "id": "node-1",
        "bg": "#DBEAFE",
    }
    return placeholders.get(field_name, "exemplo")
