from fastapi import APIRouter, UploadFile, File, HTTPException, Depends
from io import BytesIO
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List
from app.models.image_processor import ImageProcessor
from app.core.config import Settings, get_settings
import time

router = APIRouter()


class BatchUploadResponse(BaseModel):
    """Batch upload response model."""

    success: bool
    message: str
    uploaded_files: List[str] = Field(..., description="List of uploaded file IDs/paths")
    total_count: int


@router.post(
    "/batch/upload",
    response_model=BatchUploadResponse,
    summary="Upload multiple images",
    description="Upload multiple image files at once for batch processing. Max 10 files, 10MB each.",
)
async def batch_upload_images(
    files: List[UploadFile] = File(..., description="Image files to upload (max 10)"),
    processor: ImageProcessor = Depends(lambda: ImageProcessor(get_settings())),
    settings: Settings = Depends(get_settings),
) -> BatchUploadResponse:
    """Upload multiple image files for batch processing."""
    if len(files) > 10:
        raise HTTPException(status_code=400, detail="Maximum 10 files allowed")

    uploaded_files = []

    for file in files:
        file_content = BytesIO(await file.read())
        content_type = file.content_type or "image/jpeg"

        if not processor.validate_format(file_content, content_type):
            raise HTTPException(
                status_code=400,
                detail=f"Invalid format in {file.filename}: {', '.join(settings.allowed_extensions)}",
            )

        file_size = len(file_content.getvalue())
        if file_size > settings.max_upload_size:
            raise HTTPException(
                status_code=413, detail=f"File too large: {file.filename} ({file_size} bytes)"
            )

        try:
            timestamp = int(time.time())
            filename = file.filename or f"upload_{timestamp}.jpg"
            output_path = processor.save_uploaded_image(file_content, filename)
            uploaded_files.append(output_path)
        except Exception as e:
            raise HTTPException(status_code=500, detail=f"Failed to save {file.filename}: {e}")

    return BatchUploadResponse(
        success=True,
        message=f"Successfully uploaded {len(uploaded_files)} images",
        uploaded_files=uploaded_files,
        total_count=len(uploaded_files),
    )
