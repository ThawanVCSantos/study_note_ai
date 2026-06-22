from uuid import UUID

from pydantic import BaseModel


class GenerationSourceDocument(BaseModel):
    document_id: UUID
    original_name: str
    content: str


class GenerationContext(BaseModel):
    generation_id: UUID
    workspace_id: UUID
    source_documents: list[GenerationSourceDocument]

    def combined_source_text(self) -> str:
        parts = [f"--- {document.original_name} ---\n{document.content}" for document in self.source_documents]
        return "\n\n".join(parts)
