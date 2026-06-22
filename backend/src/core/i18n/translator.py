import json
from pathlib import Path

LOCALES_DIR = Path(__file__).parent / "locales"
_catalogs: dict[str, dict[str, str]] = {}

SUPPORTED_LOCALES = ("pt-BR", "en")
DEFAULT_LOCALE = "pt-BR"


def _load_catalog(locale: str) -> dict[str, str]:
    if locale in _catalogs:
        return _catalogs[locale]

    path = LOCALES_DIR / f"{locale}.json"

    if not path.exists():
        path = LOCALES_DIR / f"{DEFAULT_LOCALE}.json"

    _catalogs[locale] = json.loads(path.read_text(encoding="utf-8"))
    return _catalogs[locale]


def negotiate_locale(accept_language: str | None) -> str:
    if not accept_language:
        return DEFAULT_LOCALE

    normalized = accept_language.lower()

    if "pt" in normalized:
        return "pt-BR"

    if "en" in normalized:
        return "en"

    return DEFAULT_LOCALE


def translate(message_key: str, locale: str, **params: str) -> str:
    catalog = _load_catalog(locale)
    template = catalog.get(message_key, message_key)

    if not params:
        return template

    try:
        return template.format(**params)
    except KeyError:
        return template
