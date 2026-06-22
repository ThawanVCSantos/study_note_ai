from pydantic import BaseModel


class AISettings(BaseModel):
    provider: str
    model: str
    api_key: str
