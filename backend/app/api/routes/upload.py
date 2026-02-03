from fastapi import APIRouter, UploadFile, File, HTTPException, Depends
from io import BytesIO
from app.models.image_processor import ImageProcessor
from app.core.config import Settings, get_settings

router = APIRouter()


@router.post("/upload")
async def upload_image(
    file: UploadFile = File(...),
    processor: ImageProcessor = Depends(lambda: ImageProcessor(get_settings())),
    settings: Settings = Depends(get_settings),
) -> dict[str, str | int]:
    """Upload an image file."""
    # Validate format
    file_content = BytesIO(await file.read())
    content_type = file.content_type or "image/jpeg"

    if not processor.validate_format(file_content, content_type):
        raise HTTPException(
            status_code=400,
            detail=f"Invalid image format. Allowed: {', '.join(settings.allowed_extensions)}",
        )

    # Validate file size
    file_size = len(file_content.getvalue())
    if file_size > settings.max_upload_size:
        raise HTTPException(
            status_code=413,
            detail=f"File too large. Maximum size: {settings.max_upload_size / 1024 / 1024}MB",
        )

    # Save image
    try:
        output_path = processor.save_uploaded_image(
            file_content, file.filename or "upload.jpg"
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to save image: {e}")

    return {
        "message": "Image uploaded successfully",
        "image_id": output_path,
        "filename": file.filename,
        "size": file_size,
    }
