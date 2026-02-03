from fastapi import APIRouter, UploadFile, File, HTTPException, Depends
from fastapi.responses import JSONResponse
from io import BytesIO
from pydantic import BaseModel, Field
from app.models.image_processor import ImageProcessor
from app.core.config import Settings, get_settings
from slowapi import Limiter
from slowapi.util import get_remote_address

router = APIRouter()

limiter = Limiter(key_func=get_remote_address)


class UploadResponse(BaseModel):
    """Image upload response model."""

    message: str = Field(..., description="Success message after upload")
    image_id: str = Field(
        ..., description="Path or ID of the uploaded image for subsequent operations"
    )
    filename: str = Field(..., description="Original filename of the uploaded file")
    size: int = Field(..., description="File size in bytes")


class UploadResponse(BaseModel):
    """Image upload response model."""

    message: str = Field(..., description="Success message after upload")
    image_id: str = Field(
        ..., description="Path or ID of the uploaded image for subsequent operations"
    )
    filename: str = Field(..., description="Original filename of the uploaded file")
    size: int = Field(..., description="File size in bytes")


class ErrorResponse(BaseModel):
    """Error response model."""

    error: str = Field(..., description="Error message describing what went wrong")


@router.post(
    "/upload",
    response_model=UploadResponse,
    responses={
        200: {
            "description": "Image uploaded successfully",
            "content": {
                "application/json": {
                    "example": {
                        "message": "Image uploaded successfully",
                        "image_id": "uploads/abcd1234.jpg",
                        "filename": "photo.jpg",
                        "size": 524288,
                    }
                }
            },
        },
        400: {
            "description": "Invalid image format or corrupt file",
            "content": {
                "application/json": {
                    "example": {"error": "Invalid image format. Allowed: jpg, jpeg, png, webp"}
                }
            },
        },
        413: {
            "description": "File exceeds maximum allowed size",
            "content": {
                "application/json": {"example": {"error": "File too large. Maximum size: 10MB"}}
            },
        },
    },
    summary="Upload image",
    description="""Upload an image file for style transfer processing.

Supported formats:
- JPEG (.jpg, .jpeg)
- PNG (.png)
- WebP (.webp)

The image will be validated for format and size before being saved to the uploads directory.
Maximum file size: 10MB (configurable via `MAX_UPLOAD_SIZE`).

### Workflow

1. Upload your source image using this endpoint
2. Note the `image_id` returned in the response
3. Use the `image_id` when calling the style transfer endpoint

### Error Handling

- **400**: Image format not supported or file is corrupted
- **413**: File size exceeds maximum allowed (default: 10MB)
- **500**: Internal server error during file save operation
""",
    operation_id="upload_image",
    tags=["Upload"],
)
async def upload_image(
    file: UploadFile = File(
        ..., description="Image file to upload. Supported formats: JPG, JPEG, PNG, WebP"
    ),
    processor: ImageProcessor = Depends(lambda: ImageProcessor(get_settings())),
    settings: Settings = Depends(get_settings),
) -> UploadResponse:
    """Upload an image file for processing."""
    file_content = BytesIO(await file.read())
    content_type = file.content_type or "image/jpeg"

    if not processor.validate_format(file_content, content_type):
        raise HTTPException(
            status_code=400,
            detail=f"Invalid image format. Allowed: {', '.join(settings.allowed_extensions)}",
        )

    file_size = len(file_content.getvalue())
    if file_size > settings.max_upload_size:
        raise HTTPException(
            status_code=413,
            detail=f"File too large. Maximum size: {settings.max_upload_size / 1024 / 1024}MB",
        )

    try:
        output_path = processor.save_uploaded_image(file_content, file.filename or "upload.jpg")
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to save image: {e}")

    return UploadResponse(
        message="Image uploaded successfully",
        image_id=output_path,
        filename=file.filename,
        size=file_size,
    )
