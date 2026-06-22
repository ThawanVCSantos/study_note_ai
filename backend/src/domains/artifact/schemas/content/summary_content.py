from pydantic import BaseModel


class SummaryContent(BaseModel):
    text: str
