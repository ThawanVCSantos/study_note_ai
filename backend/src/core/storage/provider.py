from functools import lru_cache

from src.core.config.settings import settings
from src.core.storage.file_manager import FileManager


@lru_cache
def get_file_manager() -> FileManager:
    return FileManager(settings.storage.path)
