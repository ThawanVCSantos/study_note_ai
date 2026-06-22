from pydantic import BaseModel, HttpUrl


class AttachDocumentFromUrlRequest(BaseModel):
    url: HttpUrl
