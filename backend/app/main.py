"""FastAPI application entry point."""

import logging
from fastapi import FastAPI, Depends
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.gzip import GZipMiddleware
from fastapi.middleware.trustedhost import TrustedHostMiddleware
from pydantic import BaseModel
from app.core.config import Settings, get_settings
from app.models.nim_style_engine import NIMStyleTransferEngine
from app.models.image_processor import ImageProcessor
from app.models.style_library import StyleLibrary
from app.core.cleanup import manual_cleanup, get_directory_stats
from app.api.routes import upload, style_transfer
from app.api.routes.outputs.outputs import router as outputs_router
from app.core.error_handlers import register_error_handlers, log_requests
from typing import Dict

# Singletons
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


# Response models
class HealthResponse(BaseModel):
    """Health check response."""

    status: str
    message: str | None = None


class NIMHealthResponse(BaseModel):
    """NIM API health check response."""

    status: str
    message: str
    api_available: bool


class StatsResponse(BaseModel):
    """Directory statistics response."""

    uploads: Dict[str, int]
    outputs: Dict[str, int]


class CleanupResponse(BaseModel):
    """Cleanup response."""

    status: str
    deleted_files: int


app = FastAPI(
    title="Style Transfer API",
    description="Image style transfer using Stable Diffusion",
    version="0.1.0",
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s - %(name)s - %(levelname)s - %(message)s",
    handlers=[logging.StreamHandler()],
)

# Request logging middleware
app.middleware("http")(log_requests)

# Trusted hosts
app.add_middleware(TrustedHostMiddleware, allowed_hosts=["*"])

# Gzip middleware for response compression
app.add_middleware(GZipMiddleware, minimum_size=1000)

# CORS middleware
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

# Register global error handlers
register_error_handlers(app)

# Include routers
app.include_router(upload.router, prefix="/api", tags=["upload"])
app.include_router(style_transfer.router, prefix="/api", tags=["style-transfer"])
app.include_router(outputs_router, tags=["outputs"])


@app.get("/", response_model=HealthResponse)
async def root() -> HealthResponse:
    """Health check endpoint."""
    return HealthResponse(status="ok", message="Style Transfer API is running")


@app.get("/health/nim", response_model=NIMHealthResponse)
async def check_nim_health(
    engine: NIMStyleTransferEngine = Depends(get_engine),
) -> NIMHealthResponse:
    """Check NVIDIA NIM API health status."""
    health = engine.check_health()
    return NIMHealthResponse(**health)


@app.get("/stats", response_model=StatsResponse)
async def get_stats(settings: Settings = Depends(get_settings)) -> StatsResponse:
    """Get statistics about files in upload and output directories."""
    stats = get_directory_stats(settings)
    return StatsResponse(
        uploads=stats.get("uploads", {"files": 0, "total_size_mb": 0}),
        outputs=stats.get("outputs", {"files": 0, "total_size_mb": 0}),
    )


@app.post("/cleanup", response_model=CleanupResponse)
async def run_cleanup(settings: Settings = Depends(get_settings)) -> CleanupResponse:
    """Manually trigger file cleanup."""
    result = manual_cleanup(settings)
    return CleanupResponse(status="completed", deleted_files=result["deleted_files"])
