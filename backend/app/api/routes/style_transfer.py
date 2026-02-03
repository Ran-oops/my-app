from fastapi import APIRouter, HTTPException, Depends
from PIL import Image
import time
from pathlib import Path
from app.models.nim_style_engine import NIMStyleTransferEngine
from app.models.style_library import StyleLibrary
from app.core.config import Settings, get_settings
from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any

router = APIRouter()


def get_style_library(settings: Settings = Depends(get_settings)) -> StyleLibrary:
    """Get style library instance."""
    return StyleLibrary(settings)


class StyleTransferRequest(BaseModel):
    """Style transfer request model."""

    image_id: str = Field(..., description="Path to source image")
    style_prompt: Optional[str] = Field(None, description="Style description text")
    style_id: Optional[str] = Field(None, description="Preset style name")
    strength: float = Field(default=0.75, ge=0.0, le=1.0)
    guidance_scale: Optional[float] = Field(default=7.5, ge=1.0, le=20.0)
    steps: Optional[int] = Field(default=50, ge=10, le=100)


class StyleTransferResponse(BaseModel):
    """Style transfer response model."""

    status: str
    message: str
    result_path: Optional[str] = None
    preview_url: Optional[str] = None
    processing_time: float


@router.post("/transfer", response_model=StyleTransferResponse)
async def transfer_style(
    request: StyleTransferRequest,
    settings: Settings = Depends(get_settings),
    library: StyleLibrary = Depends(get_style_library),
) -> StyleTransferResponse:
    """Apply style transfer to an image."""
    start_time = time.time()

    # Validate source image exists
    if not Path(request.image_id).exists():
        raise HTTPException(status_code=404, detail="Source image not found")

    # Load source image
    try:
        source_image = Image.open(request.image_id).convert("RGB")
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Failed to load image: {e}")

    # Determine style prompt
    prompt = request.style_prompt
    if request.style_id:
        style = library.get_style(request.style_id)
        if not style:
            raise HTTPException(
                status_code=404, detail=f"Style '{request.style_id}' not found"
            )
        prompt = style["prompt"]

    if not prompt:
        raise HTTPException(
            status_code=400, detail="Either style_prompt or style_id required"
        )

    # Use NIM engine for style transfer
    engine = NIMStyleTransferEngine(settings)

    # Apply style transfer
    try:
        result_image = engine.apply_style(
            source_image,
            prompt,
            strength=request.strength,
            guidance_scale=request.guidance_scale,
            num_steps=request.steps,
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Style transfer failed: {e}")

    # Save result
    Path(settings.output_dir).mkdir(parents=True, exist_ok=True)
    output_filename = f"styled_{int(time.time())}.jpg"
    output_path = str(Path(settings.output_dir) / output_filename)
    result_image.save(output_path, quality=95)

    processing_time = time.time() - start_time

    return StyleTransferResponse(
        status="success",
        message="Style transfer completed",
        result_path=output_path,
        preview_url=f"/outputs/{output_filename}",
        processing_time=processing_time,
    )


class StyleListResponse(BaseModel):
    """Style list response model."""

    styles: List[Dict[str, Any]]
    count: int


@router.get("/styles", response_model=StyleListResponse)
async def list_styles(
    library: StyleLibrary = Depends(lambda: StyleLibrary(get_settings())),
) -> StyleListResponse:
    """List available preset styles."""
    styles = library.list_styles()
    return StyleListResponse(styles=styles, count=len(styles))


class StyleCreateResponse(BaseModel):
    """Style creation response model."""

    message: str
    style: Dict[str, Any]


@router.post("/styles", response_model=StyleCreateResponse)
async def create_style(
    name: str,
    image_path: str,
    prompt: Optional[str] = None,
    tags: Optional[List[str]] = None,
    library: StyleLibrary = Depends(lambda: StyleLibrary(get_settings())),
) -> StyleCreateResponse:
    """Create a new style preset."""
    style = library.add_style(name, image_path, prompt, tags)
    return StyleCreateResponse(message="Style created", style=style)
