from enum import StrEnum


class BlockType(StrEnum):
    TEXT = "TEXT"
    IMAGE = "IMAGE"
    TABLE = "TABLE"
    CODE = "CODE"
    LINK = "LINK"
    OTHER = "OTHER"
