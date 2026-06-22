import json
import re


def parse_structured_json_response(raw_text: str) -> dict | list:
    text = _strip_markdown_fence(raw_text.strip())
    text = _extract_json_fragment(text)

    try:
        return json.loads(text)
    except json.JSONDecodeError as first_exc:
        try:
            data, _ = json.JSONDecoder().raw_decode(text)
            return data
        except json.JSONDecodeError as second_exc:
            raise second_exc from first_exc


def _strip_markdown_fence(text: str) -> str:
    fenced = re.match(
        r"^```(?:json)?\s*\n?(.*?)\n?```\s*$",
        text,
        flags=re.DOTALL | re.IGNORECASE,
    )

    if fenced:
        return fenced.group(1).strip()

    if text.startswith("```"):
        text = re.sub(r"^```(?:json)?\s*", "", text, count=1, flags=re.IGNORECASE)
        text = re.sub(r"\s*```$", "", text, count=1)

    return text.strip()


def _extract_json_fragment(text: str) -> str:
    start_object = text.find("{")
    start_array = text.find("[")

    if start_object == -1 and start_array == -1:
        return text

    if start_object == -1:
        return text[start_array:]

    if start_array == -1:
        return text[start_object:]

    return text[min(start_object, start_array) :]
