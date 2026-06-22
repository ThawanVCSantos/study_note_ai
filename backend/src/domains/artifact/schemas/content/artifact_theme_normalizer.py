from typing import Any

from src.domains.artifact.schemas.content.artifact_theme import (
    DEFAULT_ARTIFACT_THEME,
    ArtifactTheme,
)


def _normalize_theme_item(raw: Any) -> dict[str, str]:
    if isinstance(raw, dict) and "bg" in raw and "text" in raw:
        return {
            "bg": str(raw["bg"]),
            "text": str(raw["text"]),
        }

    default = DEFAULT_ARTIFACT_THEME.light.model_dump(mode="json")
    return default


def normalize_theme(raw: Any) -> ArtifactTheme:
    if not isinstance(raw, dict):
        return DEFAULT_ARTIFACT_THEME

    if "light" in raw and "dark" in raw:
        return ArtifactTheme(
            light=_normalize_theme_item(raw["light"]),
            dark=_normalize_theme_item(raw["dark"]),
        )

    if "bg" in raw and "text" in raw:
        item = _normalize_theme_item(raw)
        return ArtifactTheme(light=item, dark=item)

    return DEFAULT_ARTIFACT_THEME


def normalize_flash_card_content_data(data: Any) -> Any:
    if not isinstance(data, dict):
        return data

    cards = data.get("cards")

    if not isinstance(cards, list):
        return data

    for card in cards:
        if not isinstance(card, dict):
            continue

        theme_raw = card.pop("colors", card.get("theme"))
        card["theme"] = normalize_theme(theme_raw).model_dump(mode="json")

    return data


def normalize_mind_map_content_data(data: Any) -> Any:
    if not isinstance(data, dict):
        return data

    nodes = data.get("nodes")

    if not isinstance(nodes, list):
        return data

    for node in nodes:
        if not isinstance(node, dict):
            continue

        theme_raw = node.pop("colors", node.get("theme"))
        node["theme"] = normalize_theme(theme_raw).model_dump(mode="json")

    return data
