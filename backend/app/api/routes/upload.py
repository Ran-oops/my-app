"""Upload routes."""

from fastapi import APIRouter, File, UploadFile

router = APIRouter()


@router.post("/upload")
async def upload_image(file: UploadFile = File(...)) -> dict[str, str]:
    """Upload an image file."""
    # TODO: Implement file upload logic
    return {"message": "Upload endpoint - to be implemented", "filename": file.filename or "unknown"}
