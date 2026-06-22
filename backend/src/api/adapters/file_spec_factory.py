from uuid import UUID

from fastapi import UploadFile

from src.core.storage.models.file_spec import FileSpec


class FileSpecFactory:
    @staticmethod
    async def from_upload(upload: UploadFile, file_id: UUID, directory: str) -> FileSpec:
        content = await upload.read()

        return FileSpec(
            content=content,
            filename=upload.filename,
            directory=directory,
            file_id=file_id,
        )

    @staticmethod
    def from_bytes(content: bytes, filename: str, file_id: UUID, directory: str) -> FileSpec:
        return FileSpec(
            content=content,
            filename=filename,
            directory=directory,
            file_id=file_id,
        )
