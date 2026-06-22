import re
from urllib.parse import urlparse


def build_html_filename(title: str, url: str) -> str:
    base_name = _sanitize_filename(title) or _hostname_slug(url)
    if not base_name.endswith(".html"):
        return f"{base_name}.html"
    return base_name


def _sanitize_filename(value: str) -> str:
    sanitized = re.sub(r"[^\w\s-]", "", value.strip())
    sanitized = re.sub(r"\s+", "-", sanitized)
    return sanitized[:80]


def _hostname_slug(url: str) -> str:
    hostname = urlparse(url).hostname or "pagina"
    return hostname.replace(".", "-")
