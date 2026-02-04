from fastapi import APIRouter, HTTPException
from fastapi.responses import FileResponse
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List
from zipfile import ZipFile
import io
import tempfile

router = APIRouter()


class ZipDownloadRequest(BaseModel):
    """ZIP download request model."""

    file_paths: List[str] = Field(..., description="List of file paths to include in ZIP")


@router.post("/batch/download", summary="Download batch results as ZIP")
async def download_batch_as_zip(request: ZipDownloadRequest):
    """Download multiple files as a ZIP archive."""
    if len(request.file_paths) == 0:
        raise HTTPException(status_code=400, detail="No files provided")

    if len(request.file_paths) > 50:
        raise HTTPException(status_code=400, detail="Maximum 50 files allowed")

    missing_files = [f for f in request.file_paths if not Path(f).exists()]
    if missing_files:
        raise HTTPException(status_code=404, detail=f"Files not found: {', '.join(missing_files)}")

    zip_buffer = io.BytesIO()

    with ZipFile(zip_buffer, "w", zipfile.ZIP_DEFLATED) as zip_file:
        for file_path in request.file_paths:
            file_name = Path(file_path).name
            zip_file.write(file_path, file_name)

    zip_buffer.seek(0)

    with tempfile.NamedTemporaryFile(delete=False, suffix=".zip") as temp_file:
        temp_file.write(zip_buffer.getvalue())
        temp_file_path = temp_file.name

    return FileResponse(
        temp_file_path,
        media_type="application/zip",
        filename="batch_results.zip",
    )
