from fastapi import APIRouter, HTTPException, Depends, Query
from PIL import Image
import time
from pathlib import Path
from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any
from app.models.nim_style_engine import NIMStyleTransferEngine
from app.models.style_library import StyleLibrary
from app.core.config import Settings, get_settings

router = APIRouter()


def get_style_library(settings: Settings = Depends(get_settings)) -> StyleLibrary:
    """Get style library instance."""
    return StyleLibrary(settings)


class StyleTransferRequest(BaseModel):
    """Style transfer request model."""

    image_id: str = Field(
        ...,
        description="Path or ID of the source image (obtained from /api/upload response)",
        examples=["uploads/abcd1234.jpg"],
    )
    style_prompt: Optional[str] = Field(
        None,
        description="Custom style description text. Ignored if style_id is provided.",
        examples=["A painting in the style of Van Gogh"],
    )
    style_id: Optional[str] = Field(
        None,
        description="Preset style name from the style library (see /api/styles for available styles).",
        examples=["van_gogh", "anime"],
    )
    strength: float = Field(
        default=0.75,
        ge=0.0,
        le=1.0,
        description="How strongly to apply the style (0.0 = minimal, 1.0 = maximum).",
    )
    guidance_scale: Optional[float] = Field(
        default=7.5,
        ge=1.0,
        le=20.0,
        description="Guidance scale: how strictly to follow the style prompt (higher = more faithful to prompt).",
    )
    steps: Optional[int] = Field(
        default=50,
        ge=10,
        le=100,
        description="Number of denoising steps (higher = better quality, slower processing).",
    )

    model_config = {
        "json_schema_extra": {
            "examples": [
                {
                    "image_id": "uploads/abcd1234.jpg",
                    "style_id": "van_gogh",
                    "strength": 0.75,
                    "guidance_scale": 7.5,
                    "steps": 50,
                },
                {
                    "image_id": "uploads/abcd1234.jpg",
                    "style_prompt": "A cyberpunk style image with neon lights and futuristic elements",
                    "strength": 0.8,
                    "guidance_scale": 8.0,
                    "steps": 60,
                },
            ]
        }
    }


class StyleTransferResponse(BaseModel):
    """Style transfer response model."""

    status: str = Field(..., description="Operation status: 'success' or 'error'")
    message: str = Field(..., description="Status message with additional details")
    result_path: Optional[str] = Field(None, description="Full path to the generated image file")
    preview_url: Optional[str] = Field(
        None,
        description="URL to access the generated image (relative path to be appended to base URL)",
    )
    processing_time: float = Field(..., description="Processing time in seconds")


class StyleInfo(BaseModel):
    """Style information model."""

    name: str = Field(..., description="Style name/identifier")
    prompt: str = Field(..., description="Style description prompt used for generation")
    tags: Optional[List[str]] = Field(None, description="Optional tags categorizing the style")
    image_path: Optional[str] = Field(
        None, description="Path to style reference image (if available)"
    )


class StyleListResponse(BaseModel):
    """Style list response model."""

    styles: List[StyleInfo] = Field(..., description="List of available preset styles")
    count: int = Field(..., description="Total number of available styles")


class StyleCreateResponse(BaseModel):
    """Style creation response model."""

    message: str = Field(..., description="Success message")
    style: StyleInfo = Field(..., description="The created style object")


class StyleDeleteResponse(BaseModel):
    """Style deletion response model."""

    message: str = Field(..., description="Success message")
    deleted_style: str = Field(..., description="Name of the deleted style")


@router.post(
    "/transfer",
    response_model=StyleTransferResponse,
    responses={
        200: {
            "description": "Style transfer completed successfully",
            "content": {
                "application/json": {
                    "example": {
                        "status": "success",
                        "message": "Style transfer completed",
                        "result_path": "outputs/styled_1234567890.jpg",
                        "preview_url": "/outputs/styled_1234567890.jpg",
                        "processing_time": 8.5,
                    }
                }
            },
        },
        400: {
            "description": "Invalid request (missing image, style, or bad parameters)",
            "content": {
                "application/json": {
                    "example": {"error": "Either style_prompt or style_id required"}
                }
            },
        },
        404: {
            "description": "Source image or style not found",
            "content": {"application/json": {"example": {"error": "Source image not found"}}},
        },
        500: {
            "description": "Style transfer processing failed",
            "content": {
                "application/json": {
                    "example": {"error": "Style transfer failed: API connection error"}
                }
            },
        },
    },
    summary="Apply style transfer",
    description="""Apply artistic style transfer to an uploaded image using NVIDIA NIM's AI models.

### Style Options

You can apply styles in two ways:

1. **Preset Styles**: Use the `style_id` parameter to apply predefined artistic styles.
   - Available styles are listed in the `/api/styles` endpoint
   - Examples: `van_gogh`, `anime`, `monet`, `cyberpunk`, `oil_painting`, `watercolor`, etc.

2. **Custom Styles**: Use the `style_prompt` parameter for custom style descriptions.
   - Provide any descriptive text that describes the desired artistic style

### Parameters

- **strength** (0.0-1.0): Controls how much the style is applied
  - 0.1-0.3: Subtle style application
  - 0.5-0.8: Balanced style application (recommended)
  - 0.9-1.0: Strong, dominant style application

- **guidance_scale** (1.0-20.0): How strictly to follow the style prompt
  - Lower values: More creative interpretation
  - Higher values: More faithful to the style prompt

- **steps** (10-100): Number of denoising steps
  - 20-30: Faster processing, good results
  - 40-60: Balanced quality and speed
  - 70-100: Best quality, slower processing

### Workflow

1. Upload an image using the `/api/upload` endpoint
2. Call this endpoint with the `image_id` and desired style
3. Retrieve the processed image using the returned `preview_url`

### Processing Time

Processing typically takes 3-15 seconds depending on:
- Image size
- Number of steps
- NVIDIA NIM API load
""",
    operation_id="apply_style_transfer",
    tags=["Style Transfer"],
)
async def transfer_style(
    request: StyleTransferRequest,
    settings: Settings = Depends(get_settings),
    library: StyleLibrary = Depends(get_style_library),
) -> StyleTransferResponse:
    """Apply style transfer to an image."""
    start_time = time.time()

    if not Path(request.image_id).exists():
        raise HTTPException(status_code=404, detail="Source image not found")

    try:
        source_image = Image.open(request.image_id).convert("RGB")
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Failed to load image: {e}")

    prompt = request.style_prompt
    if request.style_id:
        style = library.get_style(request.style_id)
        if not style:
            raise HTTPException(status_code=404, detail=f"Style '{request.style_id}' not found")
        prompt = style["prompt"]

    if not prompt:
        raise HTTPException(status_code=400, detail="Either style_prompt or style_id required")

    engine = NIMStyleTransferEngine(settings)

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


@router.get(
    "/styles",
    response_model=StyleListResponse,
    responses={
        200: {
            "description": "List of available styles",
            "content": {
                "application/json": {
                    "example": {
                        "styles": [
                            {
                                "name": "van_gogh",
                                "prompt": "Painting in the style of Van Gogh with swirling brushwork and vivid colors",
                                "tags": ["impressionist", "post-impressionist"],
                            },
                            {
                                "name": "anime",
                                "prompt": "Japanese anime style with vibrant colors and clean lines",
                                "tags": ["anime", "manga"],
                            },
                        ],
                        "count": 8,
                    }
                }
            },
        }
    },
    summary="List available styles",
    description="Get a list of all preset styles available for style transfer. Each style includes a descriptive prompt that can be used to guide the AI model.",
    operation_id="list_styles",
    tags=["Style Transfer"],
)
async def list_styles(
    library: StyleLibrary = Depends(lambda: StyleLibrary(get_settings())),
) -> StyleListResponse:
    """List available preset styles."""
    styles = library.list_styles()
    return StyleListResponse(styles=styles, count=len(styles))


@router.post(
    "/styles",
    response_model=StyleCreateResponse,
    responses={
        200: {
            "description": "Style created successfully",
            "content": {
                "application/json": {
                    "example": {
                        "message": "Style created",
                        "style": {
                            "name": "my_custom_style",
                            "prompt": "A unique artistic style description",
                            "tags": ["custom"],
                            "image_path": "styles/my_custom_style.jpg",
                        },
                    }
                }
            },
        },
        400: {"description": "Invalid style data or duplicate style name"},
    },
    summary="Create new style",
    description="Create a new custom style preset. This is useful for defining reusable styles with custom prompts and optional reference images.",
    operation_id="create_style",
    tags=["Style Transfer"],
)
async def create_style(
    name: str = Query(..., description="Unique name/identifier for the style"),
    prompt: str = Query(..., description="Style description prompt"),
    image_path: Optional[str] = Query(None, description="Path to style reference image (optional)"),
    tags: Optional[str] = Query(None, description="Comma-separated tags (optional)"),
    library: StyleLibrary = Depends(lambda: StyleLibrary(get_settings())),
) -> StyleCreateResponse:
    """Create a new style preset."""
    tags_list = [tag.strip() for tag in tags.split(",")] if tags else None
    style = library.add_style(name, prompt, image_path, tags_list)
    return StyleCreateResponse(message="Style created", style=style)


@router.delete(
    "/styles/{style_name}",
    response_model=StyleDeleteResponse,
    responses={
        200: {
            "description": "Style deleted successfully",
            "content": {
                "application/json": {
                    "example": {"message": "Style deleted", "deleted_style": "my_custom_style"}
                }
            },
        },
        404: {
            "description": "Style not found",
            "content": {
                "application/json": {"example": {"error": "Style 'my_custom_style' not found"}}
            },
        },
    },
    summary="Delete style",
    description="Delete a custom style preset from the style library. Note that built-in preset styles cannot be deleted.",
    operation_id="delete_style",
    tags=["Style Transfer"],
)
async def delete_style(
    style_name: str,
    library: StyleLibrary = Depends(lambda: StyleLibrary(get_settings())),
) -> StyleDeleteResponse:
    """Delete a style preset."""
    if library.remove_style(style_name):
        return StyleDeleteResponse(message="Style deleted", deleted_style=style_name)
    raise HTTPException(status_code=404, detail=f"Style '{style_name}' not found")


async def delete_style(
    style_name: str = Query(..., description="Name of the style to delete"),
    library: StyleLibrary = Depends(lambda: StyleLibrary(get_settings())),
) -> StyleDeleteResponse:
    """Delete a style preset."""
    if library.remove_style(style_name):
        return StyleDeleteResponse(message="Style deleted", deleted_style=style_name)
    raise HTTPException(status_code=404, detail=f"Style '{style_name}' not found")
