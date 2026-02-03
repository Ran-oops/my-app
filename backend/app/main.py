"""FastAPI application entry point."""

from fastapi import FastAPI, Depends
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import Settings, get_settings
from app.core.cleanup import manual_cleanup, get_directory_stats
from app.models.style_transfer import StyleTransferEngine
from app.models.image_processor import ImageProcessor
from app.models.style_library import StyleLibrary
from app.api.routes import upload, style_transfer
from app.api.routes.outputs.outputs import router as outputs_router

# Singletons
_processor: ImageProcessor | None = None
_engine: StyleTransferEngine | None = None
_library: StyleLibrary | None = None


def get_processor(settings: Settings = Depends(get_settings)) -> ImageProcessor:
    """Get image processor singleton."""
    global _processor
    if _processor is None:
        _processor = ImageProcessor(settings)
    return _processor


def get_engine(settings: Settings = Depends(get_settings)) -> StyleTransferEngine:
    """Get style transfer engine singleton."""
    global _engine
    if _engine is None:
        _engine = StyleTransferEngine(settings)
    return _engine


def get_library(settings: Settings = Depends(get_settings)) -> StyleLibrary:
    """Get style library singleton."""
    global _library
    if _library is None:
        _library = StyleLibrary(settings)
    return _library


app = FastAPI(
    title="Style Transfer API",
    description="Image style transfer using Stable Diffusion",
    version="0.1.0",
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(outputs_router, tags=["outputs"])


@app.get("/")
async def root() -> dict[str, str]:
    """Health check endpoint."""
    return {"status": "ok", "message": "Style Transfer API is running"}


@app.get("/stats")
async def get_stats(settings: Settings = Depends(get_settings)) -> dict[str, any]:
    """Get statistics about files in upload and output directories."""
    return get_directory_stats(settings)


@app.post("/cleanup")
async def run_cleanup(settings: Settings = Depends(get_settings)) -> dict[str, str | int]:
    """Manually trigger file cleanup."""
    result = manual_cleanup(settings)
    return {
        "status": "completed",
        **result
    }
