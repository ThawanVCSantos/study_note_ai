from src.core.exceptions.app_exception import AppException


class NotFoundException(AppException):
    def __init__(self, message_key: str = "workspace.not_found", **params: str) -> None:
        super().__init__(message_key, status_code=404, **params)
