from pydantic import BaseModel


class LLMClientConfig(BaseModel):
    api_key: str
    model: str
    base_url: str | None = None
