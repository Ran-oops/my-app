from fastapi import APIRouter, HTTPException, Depends
from PIL import Image
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List
import time
import asyncio
from app.models.nim_style_engine import NIMStyleTransferEngine
from app.models.style_library import StyleLibrary
from app.core.config import Settings, get_settings

router = APIRouter()


class BatchTransferRequest(BaseModel):
    """Batch style transfer request model."""

    image_ids: List[str] = Field(..., description="List of image paths/IDs (from batch upload)")
    style_id: str = Field(..., description="Preset style name from style library")
    strength: float = Field(default=0.75, ge=0.0, le=1.0)
    guidance_scale: float = Field(default=7.5, ge=1.0, le=20.0)
    steps: int = Field(default=50, ge=10, le=100)


class BatchTransferResponse(BaseModel):
    """Batch style transfer response model."""

    success: bool
    message: str
    results: List[dict] = Field(..., description="List of transfer results")
    total: int
    count: int
    processing_time: float


@router.post(
    "/batch/transfer",
    response_model=BatchTransferResponse,
    summary="Apply style transfer to multiple images",
    description="Apply artistic style transfer to multiple images concurrently using asyncio.gather.",
)
async def batch_transfer_style(
    request: BatchTransferRequest,
    settings: Settings = Depends(get_settings),
    library: StyleLibrary = Depends(lambda: StyleLibrary(get_settings())),
) -> BatchTransferResponse:
    if len(request.image_ids) == 0:
        raise HTTPException(status_code=400, detail="No images provided")

    if len(request.image_ids) > 10:
        raise HTTPException(status_code=400, detail="Maximum 10 images allowed")

    style = library.get_style(request.style_id)
    if not style:
        raise HTTPException(status_code=404, detail=f"Style '{request.style_id}' not found")

    prompt = style["prompt"]
    engine = NIMStyleTransferEngine(settings)
    Path(settings.output_dir).mkdir(parents=True, exist_ok=True)

    start_time = time.time()
    results = []

    async def process_single_image(image_path: str, index: int) -> dict:
        try:
            if not Path(image_path).exists():
                return {
                    "index": index,
                    "image_id": image_path,
                    "success": False,
                    "error": "Image not found",
                }

            source_image = Image.open(image_path).convert("RGB")
            result_image = engine.apply_style(
                source_image,
                prompt,
                strength=request.strength,
                guidance_scale=request.guidance_scale,
                num_steps=request.steps,
            )

            output_filename = f"batch_{index}_{int(time.time())}_{Path(image_path).stem}.jpg"
            output_path = str(Path(settings.output_dir) / output_filename)
            result_image.save(output_path, quality=95)

            return {
                "index": index,
                "image_id": image_path,
                "success": True,
                "result_path": output_path,
                "preview_url": f"/outputs/{output_filename}",
            }
        except Exception as e:
            return {"index": index, "image_id": image_path, "success": False, "error": str(e)}

    tasks = [process_single_image(img_id, i) for i, img_id in enumerate(request.image_ids)]
    results = await asyncio.gather(*tasks)

    processing_time = time.time() - start_time
    success_count = sum(1 for r in results if r["success"])

    return BatchTransferResponse(
        success=True,
        message=f"Processed {success_count}/{len(results)} images successfully",
        results=results,
        total=len(results),
        count=success_count,
        processing_time=processing_time,
    )
