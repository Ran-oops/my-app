from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel, Field
from typing import List
import time
import asyncio
from pathlib import Path
from app.core.config import Settings, get_settings

router = APIRouter()


class BatchEditRequest(BaseModel):
    """Batch edit request model."""

    image_ids: List[str] = Field(..., description="List of image paths to edit")
    operation: str = Field(..., description="Edit operation type")
    params: dict = Field(default_factory=dict, description="Operation parameters")


class BatchEditResponse(BaseModel):
    """Batch edit response model."""

    success: bool
    message: str
    results: List[dict]
    total: int
    count: int


@router.post(
    "/batch/edit",
    summary="Apply edit operation to multiple images",
    description="Apply edit operation to multiple images concurrently.",
)
async def batch_edit_images(
    request: BatchEditRequest,
    settings: Settings = Depends(get_settings),
) -> BatchEditResponse:
    if len(request.image_ids) == 0:
        raise HTTPException(status_code=400, detail="No images provided")

    if len(request.image_ids) > 10:
        raise HTTPException(status_code=400, detail="Maximum 10 images allowed")

    async def edit_single_image(image_path: str, index: int) -> dict:
        try:
            if not Path(image_path).exists():
                return {
                    "index": index,
                    "success": False,
                    "error": "Image not found",
                    "image_id": image_path,
                }

            result_path = ""

            if request.operation == "crop":
                from PIL import Image

                img = Image.open(image_path)
                width = request.params.get("width", img.width)
                height = request.params.get("height", img.height)
                x = request.params.get("x", 0)
                y = request.params.get("y", 0)
                cropped = img.crop((x, y, x + width, y + height))
                output_filename = f"batch_crop_{index}_{int(time.time())}.jpg"
                result_path = str(Path(settings.output_dir) / output_filename)
                cropped.save(result_path)

            elif request.operation == "rotate":
                from PIL import Image

                img = Image.open(image_path)
                angle = request.params.get("angle", 90)
                direction = request.params.get("direction", "clockwise")
                if direction == "clockwise":
                    angle = -angle
                result_img = img.rotate(angle)
                output_filename = f"batch_rotate_{index}_{int(time.time())}.jpg"
                result_path = str(Path(settings.output_dir) / output_filename)
                result_img.save(result_path)

            elif request.operation == "flip":
                from PIL import Image

                img = Image.open(image_path)
                axis = request.params.get("axis", "horizontal")
                if axis == "horizontal":
                    result_img = img.transpose(Image.FLIP_LEFT_RIGHT)
                else:
                    result_img = img.transpose(Image.FLIP_TOP_BOTTOM)
                output_filename = f"batch_flip_{index}_{int(time.time())}.jpg"
                result_path = str(Path(settings.output_dir) / output_filename)
                result_img.save(result_path)

            elif request.operation == "adjust":
                from PIL import Image, ImageEnhance

                img = Image.open(image_path).convert("RGB")
                brightness = request.params.get("brightness", 1.0)
                contrast = request.params.get("contrast", 1.0)
                saturation = request.params.get("saturation", 1.0)

                enhancer = ImageEnhance.Color(img)
                if saturation != 1.0:
                    img = enhance.enhance(saturation)
                enhancer = ImageEnhance.Brightness(img)
                if brightness != 1.0:
                    img = enhancer.enhance(brightness)
                enhancer = ImageEnhance.Contrast(img)
                if contrast != 1.0:
                    img = enhancer.enhance(contrast)

                output_filename = f"batch_adjust_{index}_{int(time.time())}.jpg"
                result_path = str(Path(settings.output_dir) / output_filename)
                img.save(result_path)

            elif request.operation == "resize":
                from PIL import Image

                img = Image.open(image_path)
                width = request.params.get("width", img.width)
                height = request.params.get("height", img.height)
                maintain_aspect = request.params.get("maintain_aspect_ratio", True)
                if maintain_aspect:
                    img.thumbnail((width, height), Image.LANCZOS)
                else:
                    img = img.resize((width, height), Image.LANCZOS)
                output_filename = f"batch_resize_{index}_{int(time.time())}.jpg"
                result_path = str(Path(settings.output_dir) / output_filename)
                img.save(result_path)

            elif request.operation == "scale":
                from PIL import Image

                img = Image.open(image_path)
                scale = request.params.get("scale", 1.0)
                new_size = (int(img.width * scale), int(img.height * scale))
                result_img = img.resize(new_size, Image.LANCZOS)
                output_filename = f"batch_scale_{index}_{int(time.time())}.jpg"
                result_path = str(Path(settings.output_dir) / output_filename)
                result_img.save(result_path)

            elif request.operation == "sharpen":
                from PIL import Image, ImageFilter

                img = Image.open(image_path)
                sharpness = request.params.get("sharpness", 1.0)
                if sharpness > 1.0:
                    result_img = img.filter(
                        ImageFilter.UnsharpMask(radius=2, percent=sharpness * 100, threshold=3)
                    )
                else:
                    result_img = img.filter(ImageFilter.SHARPEN)
                output_filename = f"batch_sharpen_{index}_{int(time.time())}.jpg"
                result_path = str(Path(settings.output_dir) / output_filename)
                result_img.save(result_path)

            elif request.operation == "blur":
                from PIL import Image, ImageFilter

                img = Image.open(image_path)
                blur_amount = request.params.get("blur_amount", 2.0)
                result_img = img.filter(ImageFilter.GaussianBlur(radius=int(blur_amount)))
                output_filename = f"batch_blur_{index}_{int(time.time())}.jpg"
                result_path = str(Path(settings.output_dir) / output_filename)
                result_img.save(result_path)

            elif request.operation == "denoise":
                from PIL import Image, ImageFilter

                img = Image.open(image_path)
                intensity = request.params.get("intensity", 3)
                result_img = img.filter(ImageFilter.MedianFilter(size=intensity))
                output_filename = f"batch_denoise_{index}_{int(time.time())}.jpg"
                result_path = str(Path(settings.output_dir) / output_filename)
                result_img.save(result_path)

            elif request.operation == "filter":
                from PIL import Image

                img = Image.open(image_path)
                filter_type = request.params.get("filter_type", "grayscale")
                filter_int = request.params.get("intensity", 1.0)

                if filter_type == "grayscale":
                    result_img = img.convert("L")
                elif filter_type == "sepia":
                    result_img = img.convert("RGB")
                    for x in range(result_img.width):
                        for y in range(result_img.height):
                            r, g, b = result_img.getpixel((x, y))
                            tr = int(0.393 * r + 0.769 * g + 0.189 * b)
                            tg = int(0.349 * r + 0.686 * g + 0.168 * b)
                            tb = int(0.272 * r + 0.534 * g + 0.131 * b)
                            result_img.putpixel((x, y), (tr, tg, tb))
                else:
                    result_img = img

                output_filename = f"batch_filter_{index}_{int(time.time())}.jpg"
                result_path = str(Path(settings.output_dir) / output_filename)
                result_img.save(result_path)

            else:
                return {
                    "index": index,
                    "success": False,
                    "error": f"Unknown operation: {request.operation}",
                    "image_id": image_path,
                }

            return {
                "index": index,
                "success": True,
                "image_id": image_path,
                "result_path": result_path,
                "preview_url": f"/outputs/{Path(result_path).name}",
            }
        except Exception as e:
            return {"index": index, "success": False, "error": str(e), "image_id": image_path}

    tasks = [edit_single_image(img, i) for i, img in enumerate(request.image_ids)]
    results = await asyncio.gather(*tasks)

    success_count = sum(1 for r in results if r["success"])

    return BatchEditResponse(
        success=True,
        message=f"Processed {success_count}/{len(results)} images",
        results=results,
        total=len(results),
        count=success_count,
    )
