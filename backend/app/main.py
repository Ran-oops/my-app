"""FastAPI application entry point."""

import logging
from fastapi import FastAPI, Depends, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.gzip import GZipMiddleware
from fastapi.middleware.trustedhost import TrustedHostMiddleware
from fastapi.responses import PlainTextResponse
from pydantic import BaseModel, Field
from typing import Dict
from slowapi.errors import RateLimitExceeded
from app.core.config import Settings, get_settings
from app.models.nim_style_engine import NIMStyleTransferEngine
from app.models.image_processor import ImageProcessor
from app.models.style_library import StyleLibrary
from app.core.cleanup import manual_cleanup, get_directory_stats
from app.api.routes import (
    upload,
    style_transfer,
    image_edit,
    batch_upload,
    batch_transfer,
    batch_edit,
    batch_download,
    style_presets,
)
from app.api.routes.outputs.outputs import router as outputs_router
from app.core.error_handlers import register_error_handlers, log_requests
from app.core.rate_limit import get_limiter, rate_limit_handler
from app.core.metrics import get_tracker, format_prometheus_metrics, get_system_metrics

_processor: ImageProcessor | None = None
_engine: NIMStyleTransferEngine | None = None
_library: StyleLibrary | None = None


def get_processor(settings: Settings = Depends(get_settings)) -> ImageProcessor:
    """Get image processor singleton."""
    global _processor
    if _processor is None:
        _processor = ImageProcessor(settings)
    return _processor


def get_engine(settings: Settings = Depends(get_settings)) -> NIMStyleTransferEngine:
    """Get style transfer engine singleton."""
    global _engine
    if _engine is None:
        _engine = NIMStyleTransferEngine(settings)
    return _engine


def get_library(settings: Settings = Depends(get_settings)) -> StyleLibrary:
    """Get style library singleton."""
    global _library
    if _library is None:
        _library = StyleLibrary(settings)
    return _library


class HealthResponse(BaseModel):
    """Health check response."""

    status: str = Field(..., description="Service status: 'ok' if healthy")
    message: str | None = Field(None, description="Optional status message")


class NIMHealthResponse(BaseModel):
    """NIM API health check response."""

    status: str = Field(..., description="Health check status: 'healthy' or 'unhealthy'")
    message: str = Field(..., description="Detailed health status message")
    api_available: bool = Field(..., description="Whether the NVIDIA NIM API is accessible")


class StatsResponse(BaseModel):
    """Directory statistics response."""

    uploads: Dict[str, int] = Field(..., description="Upload directory statistics")
    outputs: Dict[str, int] = Field(..., description="Output directory statistics")


class CleanupResponse(BaseModel):
    """Cleanup response."""

    status: str = Field(..., description="Cleanup operation status")
    deleted_files: int = Field(..., description="Number of deleted files")


app = FastAPI(
    title="Style Transfer API",
    description="""
AI-powered image style transfer API using NVIDIA NIM.

This API allows you to upload images and apply various artistic styles using generative AI models.
It uses the NVIDIA NIM API for fast, cloud-based style transfer without requiring local GPU resources.

## Features

- Upload and process images in various formats (JPG, PNG, WebP)
- Apply 8 predefined artistic styles or custom style prompts
- Real-time style transfer with adjustable parameters
- File management for uploads and outputs
- Health monitoring and statistics
- Rate limiting to prevent abuse

## Authentication

The API uses the NVIDIA NIM API key for authentication. Configure the `NIM_API_KEY` in your environment
variables. Get your free API key from: https://build.nvidia.com/

## Rate Limits

Default rate limits:
- 60 requests per minute
- 1000 requests per hour

These can be customized via environment variables:
- RATE_LIMIT_ENABLED: Enable/disable rate limiting (default: true)
- RATE_LIMIT_PER_MINUTE: Requests per minute (default: 60)
- RATE_LIMIT_PER_HOUR: Requests per hour (default: 1000)
    """,
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
    openapi_url="/openapi.json",
    terms_of_service="https://example.com/terms/",
    contact={"name": "API Support", "email": "support@example.com"},
    license_info={"name": "MIT License", "url": "https://opensource.org/licenses/MIT"},
    tags=[
        {"name": "Health", "description": "Service health and monitoring endpoints"},
        {"name": "Upload", "description": "Image upload and preprocessing operations"},
        {"name": "Style Transfer", "description": "Style transfer and style management operations"},
        {"name": "Outputs", "description": "Generated image retrieval and management"},
    ],
)

limiter = get_limiter()
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, rate_limit_handler)

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s - %(name)s - %(levelname)s - %(message)s",
    handlers=[logging.StreamHandler()],
)

app.middleware("http")(log_requests)

app.add_middleware(TrustedHostMiddleware, allowed_hosts=["*"])

app.add_middleware(GZipMiddleware, minimum_size=1000)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://localhost:3000",
        "http://127.0.0.1:5173",
        "http://127.0.0.1:3000",
    ],
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allow_headers=["*"],
    expose_headers=["X-Process-Time"],
    max_age=600,
)

register_error_handlers(app)

app.include_router(upload.router, prefix="/api", tags=["Upload"])
app.include_router(style_transfer.router, prefix="/api", tags=["Style Transfer"])
app.include_router(image_edit.router, prefix="/api", tags=["Image Editing"])
app.include_router(batch_upload.router, prefix="/api", tags=["Batch"])
app.include_router(batch_transfer.router, prefix="/api", tags=["Batch"])
app.include_router(batch_edit.router, prefix="/api", tags=["Batch"])
app.include_router(batch_download.router, prefix="/api", tags=["Batch"])
app.include_router(style_presets.router, prefix="/api/presets", tags=["Style Presets"])
app.include_router(outputs_router, tags=["Outputs"])


@app.get(
    "/",
    response_model=HealthResponse,
    tags=["Health"],
    summary="Health check",
    description="Check if the API service is running and healthy.",
    responses={
        200: {
            "description": "Service is healthy",
            "content": {
                "application/json": {
                    "example": {"status": "ok", "message": "Style Transfer API is running"}
                }
            },
        }
    },
    operation_id="health_check",
)
async def root() -> HealthResponse:
    """Health check endpoint."""
    return HealthResponse(status="ok", message="Style Transfer API is running")


@app.get(
    "/health/nim",
    response_model=NIMHealthResponse,
    tags=["Health"],
    summary="NIM API health check",
    description="Check if the NVIDIA NIM API is accessible and operational. This endpoint verifies the API key and connectivity to the NIM service.",
    responses={
        200: {
            "description": "NIM API health status",
            "content": {
                "application/json": {
                    "example": {
                        "status": "healthy",
                        "message": "NIM API is responding",
                        "api_available": True,
                    }
                }
            },
        }
    },
    operation_id="nim_health_check",
)
async def check_nim_health(
    engine: NIMStyleTransferEngine = Depends(get_engine),
) -> NIMHealthResponse:
    """Check NVIDIA NIM API health status."""
    health = engine.check_health()
    return NIMHealthResponse(**health)


@app.get(
    "/stats",
    response_model=StatsResponse,
    tags=["Health"],
    summary="Storage statistics",
    description="Get current statistics about files in upload and output directories. Useful for monitoring storage usage.",
    responses={
        200: {
            "description": "Storage statistics",
            "content": {
                "application/json": {
                    "example": {
                        "uploads": {"files": 5, "total_size_mb": 12.5},
                        "outputs": {"files": 3, "total_size_mb": 8.2},
                    }
                }
            },
        }
    },
    operation_id="get_storage_stats",
)
async def get_stats(settings: Settings = Depends(get_settings)) -> StatsResponse:
    """Get statistics about files in upload and output directories."""
    stats = get_directory_stats(settings)
    return StatsResponse(
        uploads=stats.get("uploads", {"files": 0, "total_size_mb": 0}),
        outputs=stats.get("outputs", {"files": 0, "total_size_mb": 0}),
    )


@app.post(
    "/cleanup",
    response_model=CleanupResponse,
    tags=["Health"],
    summary="Cleanup old files",
    description="Manually trigger cleanup of old files from upload and output directories. Use this to free up storage space.",
    responses={
        200: {
            "description": "Cleanup completed successfully",
            "content": {
                "application/json": {"example": {"status": "completed", "deleted_files": 7}}
            },
        }
    },
    operation_id="cleanup_files",
)
async def run_cleanup(settings: Settings = Depends(get_settings)) -> CleanupResponse:
    """Manually trigger file cleanup."""
    result = manual_cleanup(settings)
    return CleanupResponse(status="completed", deleted_files=result["deleted_files"])


@app.get(
    "/metrics",
    response_class=PlainTextResponse,
    tags=["Health"],
    summary="Prometheus metrics",
    description="Returns metrics in Prometheus text format for scraping by monitoring systems. Includes request counts, response times, error counts, and system metrics.",
    operation_id="get_prometheus_metrics",
)
async def get_prometheus_metrics_endpoint() -> PlainTextResponse:
    """Get Prometheus-formatted metrics."""
    metrics = get_tracker().get_metrics()
    system = get_system_metrics()
    return PlainTextResponse(
        content=format_prometheus_metrics(metrics, system), media_type="text/plain"
    )


class MetricsResponse(BaseModel):
    """Metrics response model."""

    uptime_seconds: float = Field(..., description="Service uptime in seconds")
    requests: Dict[str, int] = Field(..., description="Request count per endpoint")
    request_times_avg: Dict[str, float] = Field(
        ..., description="Average response time per endpoint (seconds)"
    )
    request_times_p95: Dict[str, float] = Field(
        ..., description="P95 response time per endpoint (seconds)"
    )
    errors: Dict[str, int] = Field(..., description="Error count per endpoint and status code")


class SystemMetricsResponse(BaseModel):
    """System metrics response model."""

    cpu_percent: float = Field(..., description="CPU usage percentage")
    memory_percent: float = Field(..., description="Memory usage percentage")
    memory_available_mb: float = Field(..., description="Available memory in MB")
    memory_used_mb: float = Field(..., description="Used memory in MB")
    disk_usage_percent: float = Field(..., description="Disk usage percentage")
    process_memory_mb: float = Field(..., description="Process memory usage in MB")
    process_cpu_percent: float = Field(..., description="Process CPU usage percentage")


@app.get(
    "/metrics/json",
    response_model=MetricsResponse,
    tags=["Health"],
    summary="Metrics JSON",
    description="Returns application metrics in JSON format. Useful for custom monitoring integrations.",
    operation_id="get_metrics_json",
)
async def get_metrics_json() -> MetricsResponse:
    """Get metrics in JSON format."""
    return MetricsResponse(**get_tracker().get_metrics())


@app.get(
    "/metrics/system",
    response_model=SystemMetricsResponse,
    tags=["Health"],
    summary="System metrics",
    description="Returns system resource metrics including CPU, memory, and disk usage.",
    operation_id="get_system_metrics",
)
async def get_system_metrics_endpoint() -> SystemMetricsResponse:
    """Get system resource metrics."""
    return SystemMetricsResponse(**get_system_metrics())
