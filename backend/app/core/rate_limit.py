"""Rate limiting middleware for API endpoints."""

from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded
from fastapi import Request, Response
from app.core.config import Settings, get_settings
from functools import lru_cache


@lru_cache()
def get_limiter() -> Limiter:
    """Get cached rate limiter instance."""
    return Limiter(
        key_func=get_remote_address,
        storage_uri="memory://",
        default_limits=["60/minute", "1000/hour"],
    )


def rate_limit_handler(request: Request, exc: RateLimitExceeded) -> Response:
    """Custom handler for rate limit exceeded."""
    from fastapi.responses import JSONResponse

    return JSONResponse(
        status_code=429,
        content={
            "error": "Rate limit exceeded",
            "type": "rate_limit_error",
            "detail": str(exc.detail),
            "message": "Too many requests. Please try again later.",
        },
        headers={
            "Retry-After": str(exc.rate_limit.remaining_time),
            "X-RateLimit-Limit": str(exc.rate_limit.limit),
            "X-RateLimit-Remaining": str(exc.rate_limit.remaining),
            "X-RateLimit-Reset": str(int(exc.rate_limit.reset_at.timestamp())),
        },
    )


def check_rate_limit_enabled(request: Request) -> bool:
    """Check if rate limiting is enabled for the request."""
    settings: Settings = (
        request.app.state.settings if hasattr(request.app.state, "settings") else get_settings()
    )
    return settings.rate_limit_enabled
