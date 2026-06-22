from pathlib import Path

from src.core.storage.models.file_spec import FileSpec


class FileManager:
    def __init__(self, base_path: str):
        self.base_path = Path(base_path)
        self.base_path.mkdir(parents=True, exist_ok=True)

    def save(self, file_spec: FileSpec) -> str:
        ext = Path(file_spec.filename).suffix
        stored_name = f"{file_spec.file_id}{ext}"

        file_directory = self.base_path / file_spec.directory
        file_directory.mkdir(parents=True, exist_ok=True)

        full_path = file_directory / stored_name
        full_path.write_bytes(file_spec.content)

        return stored_name

    def resolve(self, path: str) -> Path:
        return self.base_path / path
