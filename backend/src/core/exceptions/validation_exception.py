from src.core.exceptions.app_exception import AppException


class ValidationException(AppException):
    def __init__(self, message_key: str, **params: str) -> None:
        super().__init__(message_key, status_code=422, **params)
