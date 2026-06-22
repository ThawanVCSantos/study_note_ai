import logging
import time
from collections.abc import Callable
from typing import TypeVar

logger = logging.getLogger(__name__)

MAX_ATTEMPTS = 4
BASE_DELAY_SECONDS = 2.0
MAX_DELAY_SECONDS = 30.0

RETRYABLE_STATUS_CODES = {429, 500, 502, 503, 504}

T = TypeVar("T")


def is_retryable_llm_error(exc: Exception) -> bool:
    try:
        from google.genai.errors import APIError

        if isinstance(exc, APIError) and exc.code in RETRYABLE_STATUS_CODES:
            return True
    except ImportError:
        pass

    try:
        from openai import (
            APIConnectionError,
            APIStatusError,
            APITimeoutError,
            InternalServerError,
            RateLimitError,
        )

        if isinstance(
            exc,
            (RateLimitError, InternalServerError, APIConnectionError, APITimeoutError),
        ):
            return True

        if isinstance(exc, APIStatusError) and exc.status_code in RETRYABLE_STATUS_CODES:
            return True
    except ImportError:
        pass

    return False


def call_with_retry(operation: Callable[[], T], *, description: str) -> T:
    last_error: Exception | None = None

    for attempt in range(1, MAX_ATTEMPTS + 1):
        try:
            return operation()
        except Exception as exc:
            if not is_retryable_llm_error(exc) or attempt == MAX_ATTEMPTS:
                raise

            last_error = exc
            delay = min(BASE_DELAY_SECONDS * (2 ** (attempt - 1)), MAX_DELAY_SECONDS)

            logger.warning(
                "Falha transitória ao %s (tentativa %s/%s): %s. Repetindo em %.1fs.",
                description,
                attempt,
                MAX_ATTEMPTS,
                exc,
                delay,
            )
            time.sleep(delay)

    if last_error is not None:
        raise last_error

    raise RuntimeError("call_with_retry terminou sem resultado")
