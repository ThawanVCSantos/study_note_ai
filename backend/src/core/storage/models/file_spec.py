from dataclasses import dataclass
from uuid import UUID


@dataclass
class FileSpec:
    content: bytes
    filename: str
    directory: str
    file_id: UUID
