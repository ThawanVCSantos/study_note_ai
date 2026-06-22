from enum import StrEnum


class DocumentProcessingStatus(StrEnum):
    NOT_PROCESSED = "NOT_PROCESSED"
    PENDING = "PENDING"
    RUNNING = "RUNNING"
    COMPLETED = "COMPLETED"
    FAILED = "FAILED"
