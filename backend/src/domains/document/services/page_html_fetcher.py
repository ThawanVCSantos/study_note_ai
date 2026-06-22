import re
from urllib.parse import urlparse

import httpx

from src.domains.document.models.page_capture import PageCapture

# TODO: Configurar User-Agent para o NoteAI
_USER_AGENT = "NoteAI/0.1 (+https://github.com/ThawanVCSantos)"
_TITLE_PATTERN = re.compile(r"<title[^>]*>(.*?)</title>", re.IGNORECASE | re.DOTALL)


class PageHtmlFetcher:
    async def fetch(self, url: str) -> PageCapture:
        async with httpx.AsyncClient(
            follow_redirects=True,
            timeout=httpx.Timeout(30.0),
        ) as client:
            response = await client.get(
                url,
                headers={"User-Agent": _USER_AGENT},
            )
            response.raise_for_status()

        html = response.text
        final_url = str(response.url)
        title = _extract_title(html) or _fallback_title(final_url)

        return PageCapture(url=final_url, title=title, html=html)


def _extract_title(html: str) -> str | None:
    match = _TITLE_PATTERN.search(html)
    if not match:
        return None

    title = re.sub(r"\s+", " ", match.group(1)).strip()
    return title or None


def _fallback_title(url: str) -> str:
    hostname = urlparse(url).hostname
    return hostname or "page-capture"
