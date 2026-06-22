from dataclasses import dataclass


@dataclass(frozen=True)
class PageCapture:
    url: str
    title: str
    html: str
