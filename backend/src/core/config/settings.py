from pydantic_settings import BaseSettings, SettingsConfigDict

from src.core.config.ai import AISettings
from src.core.config.database import DatabaseSettings
from src.core.config.storage import StorageSettings


class Settings(BaseSettings):
    database: DatabaseSettings
    storage: StorageSettings
    ai: AISettings

    model_config = SettingsConfigDict(env_file=".env", env_nested_delimiter="__")


settings = Settings()
