import logging
from fastapi import Request, status
from fastapi.responses import JSONResponse
from pydantic import ValidationError
from typing import Union, Any, Callable
from fastapi.responses import Response
import time

logger = logging.getLogger(__name__)


class ErrorResponse:
    """Standard error response format."""

    @staticmethod
    def detail(
        message: str,
        http_status: int = status.HTTP_500_INTERNAL_SERVER_ERROR,
        error_type: str = "internal_error",
    ) -> JSONResponse:
        logger.error(f"Error: {message} - Type: {error_type}")
        return JSONResponse(
            status_code=http_status,
            content={"error": message, "type": error_type},
        )

    @staticmethod
    def validation_error(message: str) -> JSONResponse:
        return ErrorResponse.detail(
            message, status.HTTP_422_UNPROCESSABLE_ENTITY, "validation_error"
        )

    @staticmethod
    def not_found(message: str = "Resource not found") -> JSONResponse:
        return ErrorResponse.detail(message, status.HTTP_404_NOT_FOUND, "not_found")

    @staticmethod
    def unauthorized(message: str = "Unauthorized") -> JSONResponse:
        return ErrorResponse.detail(message, status.HTTP_401_UNAUTHORIZED, "unauthorized")

    @staticmethod
    def not_implemented(message: str = "Not implemented") -> JSONResponse:
        return ErrorResponse.detail(message, status.HTTP_501_NOT_IMPLEMENTED, "not_implemented")


def create_error_handler(status: int, error_type: str) -> Callable:
    def handler(request: Request, exc: Exception):
        logger.error(f"{error_type}: {str(exc)}", exc_info=True)
        return JSONResponse(
            status_code=status,
            content={"error": str(exc), "type": error_type, "path": request.url.path},
        )

    return handler


# Register error handlers in app/main.py
def register_error_handlers(app) -> None:
    """Register global error handlers."""

    @app.exception_handler(ValidationError)
    async def validation_exception_handler(request: Request, exc: ValidationError):
        return ErrorResponse.validation_error(f"Validation error: {exc.errors()[0]['msg']}")

    @app.exception_handler(FileNotFoundError)
    async def not_found_handler(request: Request, exc: FileNotFoundError):
        return ErrorResponse.not_found(f"File not found: {exc.filename}")

    @app.exception_handler(ValueError)
    async def value_error_handler(request: Request, exc: ValueError):
        return ErrorResponse.detail(
            f"Invalid value: {str(exc)}", http_status=status.HTTP_400_BAD_REQUEST
        )

    @app.exception_handler(Exception)
    async def general_exception_handler(request: Request, exc: Exception):
        logger.exception("Unhandled exception occurred")
        return ErrorResponse.detail(
            f"Internal server error: {str(exc)}",
            http_status=status.HTTP_500_INTERNAL_SERVER_ERROR
            if status.HTTP_500_INTERNAL_SERVER_ERROR not in request.app.state
            else 500,
            error_type="internal_error",
        )


async def log_requests(request: Request, call_next):
    """Log all requests with timing information."""
    start_time = time.time()

    logger.info(f"Request: {request.method} {request.url.path}")

    try:
        response = await call_next(request)
    except Exception as exc:
        logger.error(f"Request failed: {exc}", exc_info=True)
        raise

    process_time = (time.time() - start_time) * 1000

    logger.info(
        f"Response: {response.status_code} - {process_time:.2f}ms - {request.method} {request.url.path}"
    )

    # Add timing header
    response.headers["X-Process-Time"] = f"{process_time:.2f}ms"

    return response
