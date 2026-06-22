from pydantic import BaseModel


class StorageSettings(BaseModel):
    path: str
