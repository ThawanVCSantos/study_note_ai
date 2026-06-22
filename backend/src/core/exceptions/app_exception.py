class AppException(Exception):
    def __init__(self, message_key: str, status_code: int = 400, **params: str) -> None:
        self.message_key = message_key
        self.params = params
        self.status_code = status_code
        super().__init__(message_key)
