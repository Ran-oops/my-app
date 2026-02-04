from fastapi import APIRouter, HTTPException, Depends
from fastapi.responses import FileResponse
from pathlib import Path
from pydantic import BaseModel, Field
from typing import Optional, Literal
from app.core.config import Settings, get_settings
import time
from PIL import Image, ImageOps, ImageEnhance, ImageFilter, ImageDraw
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


class AdjustRequest(BaseModel):
    """Image adjustment request model."""

    filename: str = Field(..., description="Filename of the image to adjust")
    brightness: float = Field(
        default=1.0,
        ge=0.0,
        le=2.0,
        description="Brightness factor (1.0 = original, < 1.0 = darker, > 1.0 = brighter)",
    )
    contrast: float = Field(
        default=1.0,
        ge=0.0,
        le=2.0,
        description="Contrast factor (1.0 = original, < 1.0 = lower contrast, > 1.0 = higher contrast)",
    )
    saturation: float = Field(
        default=1.0,
        ge=0.0,
        le=2.0,
        description="Saturation factor (1.0 = original, < 1.0 = less saturated, > 1.0 = more saturated)",
    )


class ResizeRequest(BaseModel):
    """Image resize request model."""

    filename: str = Field(..., description="Filename of the image to resize")
    width: int = Field(..., gt=0, le=10000, description="Target width in pixels")
    height: int = Field(..., gt=0, le=10000, description="Target height in pixels")
    maintain_aspect_ratio: bool = Field(
        default=True,
        description="Whether to maintain aspect ratio (width/height will be used as maximum bounds)",
    )


class ScaleRequest(BaseModel):
    """Image scale request model."""

    filename: str = Field(..., description="Filename of the image to scale")
    scale: float = Field(
        default=1.0,
        gt=0.0,
        le=4.0,
        description="Scale factor (1.0 = original size, 2.0 = double size, 0.5 = half size)",
    )


class SharpenRequest(BaseModel):
    """Image sharpen request model."""

    filename: str = Field(..., description="Filename of the image to sharpen")
    sharpness: float = Field(
        default=1.0,
        ge=0.0,
        le=3.0,
        description="Sharpness factor (1.0 = original, > 1.0 = sharper, < 1.0 = less sharp)",
    )


class BlurRequest(BaseModel):
    """Image blur request model."""

    filename: str = Field(..., description="Filename of the image to blur")
    blur_amount: float = Field(
        default=1.0,
        ge=0.0,
        le=10.0,
        description="Blur amount (0 = no blur, higher values = more blur)",
    )


class DenoiseRequest(BaseModel):
    """Image denoise request model."""

    filename: str = Field(..., description="Filename of the image to denoise")
    intensity: int = Field(
        default=3,
        ge=1,
        le=5,
        description="Denoise intensity (1-5, higher = stronger effect)",
    )


class AutoEnhanceRequest(BaseModel):
    """Image auto enhancement request model."""

    filename: str = Field(..., description="Filename of the image to enhance")
    contrast_boost: bool = Field(
        default=True,
        description="Whether to boost contrast",
    )
    color_enhance: bool = Field(
        default=True,
        description="Whether to enhance colors",
    )
    sharpness_enhance: bool = Field(
        default=True,
        description="Whether to enhance sharpness",
    )


class FilterRequest(BaseModel):
    """Image filter request model."""

    filename: str = Field(..., description="Filename of the image to filter")
    filter_type: Literal[
        "grayscale",
        "sepia",
        "vintage",
        "polaroid",
        "warm",
        "cool",
        "dramatic",
        "bw_film",
        "kodachrome",
    ] = Field(..., description="Type of filter to apply")
    intensity: float = Field(
        default=1.0,
        ge=0.0,
        le=2.0,
        description="Filter intensity (1.0 = normal, > 1.0 = stronger)",
    )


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


@router.post(
    "/adjust",
    response_model=ImageEditResponse,
    summary="Adjust image brightness, contrast, and saturation",
    description="Adjust the brightness, contrast, and saturation levels of an uploaded image.",
    operation_id="adjust_image",
    tags=["Image Editing"],
)
async def adjust_image(
    request: AdjustRequest,
    settings: Settings = Depends(get_settings),
) -> ImageEditResponse:
    """Adjust image appearance using brightness, contrast, and saturation factors."""
    start_time = time.time()

    try:
        image_path = validate_image_exists(request.filename, settings)

        with Image.open(image_path) as img:
            img = img.convert("RGB")

            if request.brightness != 1.0:
                enhancer = ImageEnhance.Brightness(img)
                img = enhancer.enhance(request.brightness)

            if request.contrast != 1.0:
                enhancer = ImageEnhance.Contrast(img)
                img = enhancer.enhance(request.contrast)

            if request.saturation != 1.0:
                enhancer = ImageEnhance.Color(img)
                img = enhancer.enhance(request.saturation)

        Path(settings.output_dir).mkdir(parents=True, exist_ok=True)
        timestamp = int(time.time())
        result_filename = f"adjusted_{Path(request.filename).stem}_b{request.brightness}_c{request.contrast}_s{request.saturation}_{timestamp}.jpg"
        result_path = Path(settings.output_dir) / result_filename

        img.save(result_path, quality=95)

        processing_time = time.time() - start_time

        return ImageEditResponse(
            message="Image adjusted successfully",
            result_filename=result_filename,
            result_path=str(result_path),
            original_filename=request.filename,
            processing_time=processing_time,
        )

    except Exception as e:
        if not isinstance(e, HTTPException):
            raise HTTPException(status_code=500, detail=f"Adjust operation failed: {e}")
        raise


@router.post(
    "/resize",
    response_model=ImageEditResponse,
    summary="Resize image to specified dimensions",
    description="Resize an image to specific width and height. Optionally maintain aspect ratio.",
    operation_id="resize_image",
    tags=["Image Editing"],
)
async def resize_image(
    request: ResizeRequest,
    settings: Settings = Depends(get_settings),
) -> ImageEditResponse:
    """Resize an image to the specified dimensions."""
    start_time = time.time()

    try:
        image_path = validate_image_exists(request.filename, settings)

        with Image.open(image_path) as img:
            original_width, original_height = img.size

            if request.maintain_aspect_ratio:
                width_ratio = request.width / original_width
                height_ratio = request.height / original_height
                scale_factor = min(width_ratio, height_ratio)
                new_width = int(original_width * scale_factor)
                new_height = int(original_height * scale_factor)
            else:
                new_width = request.width
                new_height = request.height

            resized = img.resize((new_width, new_height), Image.Resampling.LANCZOS)

        Path(settings.output_dir).mkdir(parents=True, exist_ok=True)
        timestamp = int(time.time())
        result_filename = (
            f"resized_{Path(request.filename).stem}_{new_width}x{new_height}_{timestamp}.jpg"
        )
        result_path = Path(settings.output_dir) / result_filename

        resized.save(result_path, quality=95)

        processing_time = time.time() - start_time

        return ImageEditResponse(
            message=f"Image resized to {new_width}x{new_height} successfully",
            result_filename=result_filename,
            result_path=str(result_path),
            original_filename=request.filename,
            processing_time=processing_time,
        )

    except Exception as e:
        if not isinstance(e, HTTPException):
            raise HTTPException(status_code=500, detail=f"Resize operation failed: {e}")
        raise


@router.post(
    "/scale",
    response_model=ImageEditResponse,
    summary="Scale image by percentage",
    description="Scale an image up or down by a percentage factor.",
    operation_id="scale_image",
    tags=["Image Editing"],
)
async def scale_image(
    request: ScaleRequest,
    settings: Settings = Depends(get_settings),
) -> ImageEditResponse:
    """Scale an image by the specified factor."""
    start_time = time.time()

    try:
        image_path = validate_image_exists(request.filename, settings)

        with Image.open(image_path) as img:
            original_width, original_height = img.size
            new_width = int(original_width * request.scale)
            new_height = int(original_height * request.scale)

            scaled = img.resize((new_width, new_height), Image.Resampling.LANCZOS)

        Path(settings.output_dir).mkdir(parents=True, exist_ok=True)
        timestamp = int(time.time())
        result_filename = (
            f"scaled_{Path(request.filename).stem}_{int(request.scale * 100)}perc_{timestamp}.jpg"
        )
        result_path = Path(settings.output_dir) / result_filename

        scaled.save(result_path, quality=95)

        processing_time = time.time() - start_time

        return ImageEditResponse(
            message=f"Image scaled to {int(request.scale * 100)}% successfully",
            result_filename=result_filename,
            result_path=str(result_path),
            original_filename=request.filename,
            processing_time=processing_time,
        )

    except Exception as e:
        if not isinstance(e, HTTPException):
            raise HTTPException(status_code=500, detail=f"Scale operation failed: {e}")
        raise


@router.post(
    "/sharpen",
    response_model=ImageEditResponse,
    summary="Sharpen image",
    description="Apply sharpening effect to enhance image details.",
    operation_id="sharpen_image",
    tags=["Image Enhancement"],
)
async def sharpen_image(
    request: SharpenRequest,
    settings: Settings = Depends(get_settings),
) -> ImageEditResponse:
    """Sharpen an image by the specified factor."""
    start_time = time.time()

    try:
        image_path = validate_image_exists(request.filename, settings)

        with Image.open(image_path) as img:
            img = img.convert("RGB")

            if request.sharpness != 1.0:
                enhancer = ImageEnhance.Sharpness(img)
                sharpened = enhancer.enhance(request.sharpness)
            else:
                sharpened = img

        Path(settings.output_dir).mkdir(parents=True, exist_ok=True)
        timestamp = int(time.time())
        result_filename = (
            f"sharpened_{Path(request.filename).stem}_{request.sharpness}_{timestamp}.jpg"
        )
        result_path = Path(settings.output_dir) / result_filename

        sharpened.save(result_path, quality=95)

        processing_time = time.time() - start_time

        return ImageEditResponse(
            message=f"Image sharpened (factor: {request.sharpness}) successfully",
            result_filename=result_filename,
            result_path=str(result_path),
            original_filename=request.filename,
            processing_time=processing_time,
        )

    except Exception as e:
        if not isinstance(e, HTTPException):
            raise HTTPException(status_code=500, detail=f"Sharpen operation failed: {e}")
        raise


@router.post(
    "/blur",
    response_model=ImageEditResponse,
    summary="Blur image",
    description="Apply Gaussian blur effect to the image.",
    operation_id="blur_image",
    tags=["Image Enhancement"],
)
async def blur_image(
    request: BlurRequest,
    settings: Settings = Depends(get_settings),
) -> ImageEditResponse:
    """Blur an image by the specified amount."""
    start_time = time.time()

    try:
        image_path = validate_image_exists(request.filename, settings)

        with Image.open(image_path) as img:
            img = img.convert("RGB")

            if request.blur_amount > 0:
                blurred = img.filter(ImageFilter.GaussianBlur(radius=request.blur_amount))
            else:
                blurred = img

        Path(settings.output_dir).mkdir(parents=True, exist_ok=True)
        timestamp = int(time.time())
        result_filename = (
            f"blurred_{Path(request.filename).stem}_{request.blur_amount}_{timestamp}.jpg"
        )
        result_path = Path(settings.output_dir) / result_filename

        blurred.save(result_path, quality=95)

        processing_time = time.time() - start_time

        return ImageEditResponse(
            message=f"Image blurred (radius: {request.blur_amount}) successfully",
            result_filename=result_filename,
            result_path=str(result_path),
            original_filename=request.filename,
            processing_time=processing_time,
        )

    except Exception as e:
        if not isinstance(e, HTTPException):
            raise HTTPException(status_code=500, detail=f"Blur operation failed: {e}")
        raise


@router.post(
    "/denoise",
    response_model=ImageEditResponse,
    summary="Remove noise from image",
    description="Apply median filter to reduce image noise.",
    operation_id="denoise_image",
    tags=["Image Enhancement"],
)
async def denoise_image(
    request: DenoiseRequest,
    settings: Settings = Depends(get_settings),
) -> ImageEditResponse:
    """Remove noise from an image using median filter."""
    start_time = time.time()

    try:
        image_path = validate_image_exists(request.filename, settings)

        with Image.open(image_path) as img:
            img = img.convert("RGB")

            denoised = img.filter(ImageFilter.MedianFilter(size=request.intensity))

        Path(settings.output_dir).mkdir(parents=True, exist_ok=True)
        timestamp = int(time.time())
        result_filename = (
            f"denoised_{Path(request.filename).stem}_int{request.intensity}_{timestamp}.jpg"
        )
        result_path = Path(settings.output_dir) / result_filename

        denoised.save(result_path, quality=95)

        processing_time = time.time() - start_time

        return ImageEditResponse(
            message=f"Image denoised (intensity: {request.intensity}) successfully",
            result_filename=result_filename,
            result_path=str(result_path),
            original_filename=request.filename,
            processing_time=processing_time,
        )

    except Exception as e:
        if not isinstance(e, HTTPException):
            raise HTTPException(status_code=500, detail=f"Denoise operation failed: {e}")
        raise


@router.post(
    "/auto-enhance",
    response_model=ImageEditResponse,
    summary="Auto enhance image",
    description="Automatically enhance image with contrast, color, and sharpness adjustments.",
    operation_id="auto_enhance_image",
    tags=["Image Enhancement"],
)
async def auto_enhance_image(
    request: AutoEnhanceRequest,
    settings: Settings = Depends(get_settings),
) -> ImageEditResponse:
    """Auto enhance an image using multiple enhancement techniques."""
    start_time = time.time()

    try:
        image_path = validate_image_exists(request.filename, settings)

        with Image.open(image_path) as img:
            img = img.convert("RGB")

            enhanced = img

            if request.contrast_boost:
                enhancer = ImageEnhance.Contrast(enhanced)
                enhanced = enhancer.enhance(1.2)

            if request.color_enhance:
                enhancer = ImageEnhance.Color(enhanced)
                enhanced = enhancer.enhance(1.1)

            if request.sharpness_enhance:
                enhancer = ImageEnhance.Sharpness(enhanced)
                enhanced = enhancer.enhance(1.15)

        Path(settings.output_dir).mkdir(parents=True, exist_ok=True)
        timestamp = int(time.time())
        features = []
        if request.contrast_boost:
            features.append("contrast")
        if request.color_enhance:
            features.append("color")
        if request.sharpness_enhance:
            features.append("sharpness")
        feature_str = "_".join(features) if features else "default"
        result_filename = (
            f"auto_enhanced_{Path(request.filename).stem}_{feature_str}_{timestamp}.jpg"
        )
        result_path = Path(settings.output_dir) / result_filename

        enhanced.save(result_path, quality=95)

        processing_time = time.time() - start_time

        return ImageEditResponse(
            message=f"Image auto-enhanced ({feature_str}) successfully",
            result_filename=result_filename,
            result_path=str(result_path),
            original_filename=request.filename,
            processing_time=processing_time,
        )

    except Exception as e:
        if not isinstance(e, HTTPException):
            raise HTTPException(status_code=500, detail=f"Auto-enhance operation failed: {e}")
        raise


def apply_sepia(img: Image.Image, intensity: float = 1.0) -> Image.Image:
    """Apply sepia filter to image."""
    img = img.convert("RGB")
    pixels = img.load()
    width, height = img.size

    for row in range(height):
        for col in range(width):
            pixel = pixels[col, row]
            if pixel is None:
                continue
            r, g, b = pixel

            tr = int(0.393 * r + 0.769 * g + 0.189 * b)
            tg = int(0.349 * r + 0.686 * g + 0.168 * b)
            tb = int(0.272 * r + 0.534 * g + 0.131 * b)

            tr = min(255, max(0, tr))
            tg = min(255, max(0, tg))
            tb = min(255, max(0, tb))

            r_int = int(r * (1 - intensity) + tr * intensity)
            g_int = int(g * (1 - intensity) + tg * intensity)
            b_int = int(b * (1 - intensity) + tb * intensity)

            pixels[col, row] = (r_int, g_int, b_int)

    return img


def apply_vintage(img: Image.Image, intensity: float = 1.0) -> Image.Image:
    """Apply vintage filter to image."""
    img = img.convert("RGB")
    enhancer = ImageEnhance.Color(img)
    img = enhancer.enhance(0.8 * intensity + 0.2)
    enhancer = ImageEnhance.Brightness(img)
    img = enhancer.enhance(0.9 * intensity + 0.1)
    enhancer = ImageEnhance.Contrast(img)
    img = enhancer.enhance(1.1 * intensity + 0.9)
    return img


@router.post(
    "/filter",
    response_model=ImageEditResponse,
    summary="Apply filter to image",
    description="Apply various preset filters to the image.",
    operation_id="apply_filter",
    tags=["Image Editing"],
)
async def apply_filter(
    request: FilterRequest,
    settings: Settings = Depends(get_settings),
) -> ImageEditResponse:
    """Apply a filter to an image."""
    start_time = time.time()

    try:
        image_path = validate_image_exists(request.filename, settings)

        with Image.open(image_path) as img:
            img = img.convert("RGB")

            if request.filter_type == "grayscale":
                filtered = img.convert("L").convert("RGB")
            elif request.filter_type == "sepia":
                filtered = apply_sepia(img, request.intensity)
            elif request.filter_type == "vintage":
                filtered = apply_vintage(img, request.intensity)
            elif request.filter_type == "polaroid":
                filtered = img
                enhancer = ImageEnhance.Color(filtered)
                filtered = enhancer.enhance(0.9)
                enhancer = ImageEnhance.Brightness(filtered)
                filtered = enhancer.enhance(1.05)
                enhancer = ImageEnhance.Contrast(filtered)
                filtered = enhancer.enhance(1.1)
            elif request.filter_type == "warm":
                filtered = img
                enhancer = ImageEnhance.Color(filtered)
                filtered = enhancer.enhance(1.1)
                enhancer = ImageEnhance.Brightness(filtered)
                filtered = enhancer.enhance(1.05)
            elif request.filter_type == "cool":
                filtered = img
                enhancer = ImageEnhance.Color(filtered)
                filtered = enhancer.enhance(0.9)
                enhancer = ImageEnhance.Brightness(filtered)
                filtered = enhancer.enhance(1.05)
            elif request.filter_type == "dramatic":
                filtered = img
                enhancer = ImageEnhance.Contrast(filtered)
                filtered = enhancer.enhance(1.3)
                enhancer = ImageEnhance.Color(filtered)
                filtered = enhancer.enhance(1.1)
                enhancer = ImageEnhance.Brightness(filtered)
                filtered = enhancer.enhance(1.1)
            elif request.filter_type == "bw_film":
                filtered = img.convert("L").convert("RGB")
                enhancer = ImageEnhance.Contrast(filtered)
                filtered = enhancer.enhance(1.2)
                enhancer = ImageEnhance.Brightness(filtered)
                filtered = enhancer.enhance(1.1)
            elif request.filter_type == "kodachrome":
                filtered = img
                enhancer = ImageEnhance.Color(filtered)
                filtered = enhancer.enhance(1.2)
                enhancer = ImageEnhance.Contrast(filtered)
                filtered = enhancer.enhance(1.15)
                enhancer = ImageEnhance.Brightness(filtered)
                filtered = enhancer.enhance(1.05)
            else:
                filtered = img

        Path(settings.output_dir).mkdir(parents=True, exist_ok=True)
        timestamp = int(time.time())
        result_filename = (
            f"filtered_{request.filter_type}_{Path(request.filename).stem}_{timestamp}.jpg"
        )
        result_path = Path(settings.output_dir) / result_filename

        filtered.save(result_path, quality=95)

        processing_time = time.time() - start_time

        return ImageEditResponse(
            message=f"Filter '{request.filter_type}' applied successfully",
            result_filename=result_filename,
            result_path=str(result_path),
            original_filename=request.filename,
            processing_time=processing_time,
        )

    except Exception as e:
        if not isinstance(e, HTTPException):
            raise HTTPException(status_code=500, detail=f"Filter operation failed: {e}")
        raise
