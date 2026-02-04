from fastapi import APIRouter, HTTPException, Depends
from fastapi.responses import FileResponse
from pathlib import Path
from pydantic import BaseModel, Field
from typing import Optional
from app.core.config import Settings, get_settings
import time
from PIL import Image, ImageOps
import io

router = APIRouter()


class CropRequest(BaseModel):
    """Image crop request model."""

    filename: str = Field(..., description="Filename of the image to crop")
    x: int = Field(..., ge=0, description="Crop origin x coordinate (pixels)")
    y: int = Field(..., ge=0, description="Crop origin y coordinate (pixels)")
    width: int = Field(..., gt=0, description="Crop width (pixels)")
    height: int = Field(..., gt=0, description="Crop height (pixels)")


class RotateRequest(BaseModel):
    """Image rotate request model."""

    filename: str = Field(..., description="Filename of the image to rotate")
    angle: int = Field(..., description="Rotation angle in degrees (90 or 180)")
    direction: str = Field(
        default="counterclockwise",
        description="Rotation direction: 'clockwise' or 'counterclockwise'",
    )


class FlipRequest(BaseModel):
    """Image flip request model."""

    filename: str = Field(..., description="Filename of the image to flip")
    axis: str = Field("horizontal", description="Flip axis: 'horizontal' or 'vertical'")


class ImageEditResponse(BaseModel):
    """Image edit operation response model."""

    message: str = Field(..., description="Success message")
    result_filename: str = Field(..., description="Filename of the edited image")
    result_path: str = Field(..., description="Full path to the edited image")
    original_filename: str = Field(..., description="Original filename")
    processing_time: float = Field(..., description="Processing time in seconds")


def validate_image_exists(filename: str, settings: Settings) -> Path:
    """Validate that the image exists and return its path."""
    input_dir = Path(settings.upload_dir)
    image_path = input_dir / filename

    if not image_path.exists():
        raise HTTPException(status_code=404, detail=f"Image '{filename}' not found")

    return image_path


@router.post(
    "/crop",
    response_model=ImageEditResponse,
    summary="Crop image",
    description="Crop an uploaded image to specified dimensions and position.",
    operation_id="crop_image",
    tags=["Image Editing"],
)
async def crop_image(
    request: CropRequest,
    settings: Settings = Depends(get_settings),
) -> ImageEditResponse:
    """Crop an image to the specified rectangular area."""
    start_time = time.time()

    try:
        image_path = validate_image_exists(request.filename, settings)

        with Image.open(image_path) as img:
            left = max(0, request.x)
            top = max(0, request.y)
            right = min(img.width, request.x + request.width)
            bottom = min(img.height, request.y + request.height)

            if right <= left or bottom <= top:
                raise HTTPException(
                    status_code=400,
                    detail="Invalid crop dimensions: width or height would be zero or negative",
                )

            cropped = img.crop((left, top, right, bottom))

        Path(settings.output_dir).mkdir(parents=True, exist_ok=True)
        timestamp = int(time.time())
        result_filename = f"cropped_{Path(request.filename).stem}_{timestamp}.jpg"
        result_path = Path(settings.output_dir) / result_filename

        cropped.save(result_path, quality=95)

        processing_time = time.time() - start_time

        return ImageEditResponse(
            message=f"Image cropped successfully",
            result_filename=result_filename,
            result_path=str(result_path),
            original_filename=request.filename,
            processing_time=processing_time,
        )

    except Exception as e:
        if not isinstance(e, HTTPException):
            raise HTTPException(status_code=500, detail=f"Crop operation failed: {e}")
        raise


@router.post(
    "/rotate",
    response_model=ImageEditResponse,
    summary="Rotate image",
    description="Rotate an image by 90 or 180 degrees clockwise or counterclockwise.",
    operation_id="rotate_image",
    tags=["Image Editing"],
)
async def rotate_image(
    request: RotateRequest,
    settings: Settings = Depends(get_settings),
) -> ImageEditResponse:
    """Rotate an image by the specified angle."""
    start_time = time.time()

    if request.angle not in [90, 180, 270]:
        raise HTTPException(
            status_code=400, detail="Rotation angle must be 90, 180, or 270 degrees"
        )

    if request.direction not in ["clockwise", "counterclockwise"]:
        raise HTTPException(
            status_code=400, detail="Direction must be 'clockwise' or 'counterclockwise'"
        )

    try:
        image_path = validate_image_exists(request.filename, settings)

        with Image.open(image_path) as img:
            angle = request.angle
            if request.direction == "counterclockwise":
                angle = -angle

            rotated = img.rotate(angle, expand=True)

        Path(settings.output_dir).mkdir(parents=True, exist_ok=True)
        timestamp = int(time.time())
        result_filename = f"rotated_{Path(request.filename).stem}_{angle}deg_{timestamp}.jpg"
        result_path = Path(settings.output_dir) / result_filename

        rotated.save(result_path, quality=95)

        processing_time = time.time() - start_time

        return ImageEditResponse(
            message=f"Image rotated {angle} degrees {request.direction} successfully",
            result_filename=result_filename,
            result_path=str(result_path),
            original_filename=request.filename,
            processing_time=processing_time,
        )

    except Exception as e:
        if not isinstance(e, HTTPException):
            raise HTTPException(status_code=500, detail=f"Rotate operation failed: {e}")
        raise


@router.post(
    "/flip",
    response_model=ImageEditResponse,
    summary="Flip image",
    description="Flip an image horizontally or vertically.",
    operation_id="flip_image",
    tags=["Image Editing"],
)
async def flip_image(
    request: FlipRequest,
    settings: Settings = Depends(get_settings),
) -> ImageEditResponse:
    """Flip an image along the specified axis."""
    start_time = time.time()

    if request.axis not in ["horizontal", "vertical"]:
        raise HTTPException(status_code=400, detail="Axis must be 'horizontal' or 'vertical'")

    try:
        image_path = validate_image_exists(request.filename, settings)

        with Image.open(image_path) as img:
            if request.axis == "horizontal":
                flipped = ImageOps.mirror(img)
            else:
                flipped = ImageOps.flip(img)

        Path(settings.output_dir).mkdir(parents=True, exist_ok=True)
        timestamp = int(time.time())
        result_filename = f"flipped_{request.axis}_{Path(request.filename).stem}_{timestamp}.jpg"
        result_path = Path(settings.output_dir) / result_filename

        flipped.save(result_path, quality=95)

        processing_time = time.time() - start_time

        return ImageEditResponse(
            message=f"Image flipped {request.axis} successfully",
            result_filename=result_filename,
            result_path=str(result_path),
            original_filename=request.filename,
            processing_time=processing_time,
        )

    except Exception as e:
        if not isinstance(e, HTTPException):
            raise HTTPException(status_code=500, detail=f"Flip operation failed: {e}")
        raise


@router.get(
    "/edit/{filename}",
    responses={
        200: {
            "description": "Returns the edited image file",
            "content": {"image/jpeg": {}, "image/png": {}, "image/webp": {}},
        },
        404: {"description": "Edited image not found"},
    },
    summary="Get edited image",
    description="Retrieve an edited image (cropped, rotated, or flipped) by filename.",
    operation_id="get_edited_image",
    tags=["Image Editing"],
)
async def get_edited_image(
    filename: str,
    settings: Settings = Depends(get_settings),
) -> FileResponse:
    """Serve edited image files."""
    try:
        output_dir = Path(settings.output_dir)
        output_path = output_dir / filename

        if not output_path.exists():
            raise HTTPException(status_code=404, detail="Edited image not found")

        if not output_path.is_file():
            raise HTTPException(status_code=404, detail="Edited image not found")

        return FileResponse(output_path)
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error serving file: {e}")
