from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse

from src.core.exceptions.app_exception import AppException
from src.core.i18n import negotiate_locale, translate


def register_exception_handlers(app: FastAPI) -> None:
    @app.exception_handler(AppException)
    async def handle_app_exception(request: Request, exception: AppException) -> JSONResponse:
        locale = negotiate_locale(request.headers.get("accept-language"))
        message = translate(exception.message_key, locale, **exception.params)

        return JSONResponse(
            status_code=exception.status_code,
            content={
                "detail": message,
                "code": exception.message_key,
            },
        )
