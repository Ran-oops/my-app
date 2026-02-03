from fastapi import APIRouter, HTTPException, Depends, Query
from fastapi.responses import FileResponse
from pydantic import BaseModel, Field
from pathlib import Path
from typing import List
from app.core.config import Settings, get_settings

router = APIRouter()


class OutputFile(BaseModel):
    """Output file information model."""

    filename: str = Field(..., description="Filename of the output image")
    size: int = Field(..., description="File size in bytes")


class OutputListResponse(BaseModel):
    """Output list response model."""

    outputs: List[OutputFile] = Field(..., description="List of output files")
    count: int = Field(..., description="Total number of output files")


class DeleteResponse(BaseModel):
    """Delete response model."""

    message: str = Field(..., description="Success message")
    deleted_file: str = Field(..., description="Name of the deleted file")


@router.get(
    "/outputs/{filename}",
    responses={
        200: {
            "description": "Returns the image file",
            "content": {"image/jpeg": {}, "image/png": {}, "image/webp": {}},
        },
        404: {
            "description": "Output image not found",
            "content": {"application/json": {"example": {"error": "Output image not found"}}},
        },
    },
    summary="Get output image",
    description="Retrieve a generated style transfer result image by filename. The image is returned directly as a file.",
    operation_id="get_output_image",
    tags=["Outputs"],
)
async def get_output(filename: str, settings: Settings = Depends(get_settings)) -> FileResponse:
    """Serve generated style transfer result images."""
    try:
        output_dir = Path(settings.output_dir)
        output_path = output_dir / filename

        if not output_path.exists():
            raise HTTPException(status_code=404, detail="Output image not found")

        if not output_path.is_file():
            raise HTTPException(status_code=404, detail="Output image not found")

        return FileResponse(output_path)
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error serving file: {e}")


@router.get(
    "/outputs/",
    response_model=OutputListResponse,
    responses={
        200: {
            "description": "List of available output images",
            "content": {
                "application/json": {
                    "example": {
                        "outputs": [
                            {"filename": "styled_1234567890.jpg", "size": 1048576},
                            {"filename": "styled_1234567891.jpg", "size": 987654},
                        ],
                        "count": 2,
                    }
                }
            },
        }
    },
    summary="List output images",
    description="Get a list of all generated output images available in the outputs directory. Returns filenames and file sizes, sorted by recency (newest first).",
    operation_id="list_outputs",
    tags=["Outputs"],
)
async def list_outputs(settings: Settings = Depends(get_settings)) -> OutputListResponse:
    """List all available output images."""
    try:
        output_dir = Path(settings.output_dir)
        if not output_dir.exists():
            return OutputListResponse(outputs=[], count=0)

        output_files = [
            OutputFile(filename=f.name, size=f.stat().st_size)
            for f in output_dir.iterdir()
            if f.is_file() and f.suffix.lower() in (".jpg", ".jpeg", ".png", ".webp")
        ]

        return OutputListResponse(
            outputs=sorted(output_files, key=lambda x: x.filename, reverse=True),
            count=len(output_files),
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error listing outputs: {e}")


@router.delete(
    "/outputs/{filename}",
    response_model=DeleteResponse,
    responses={
        200: {
            "description": "File deleted successfully",
            "content": {
                "application/json": {
                    "example": {
                        "message": "Output image deleted",
                        "deleted_file": "styled_1234567890.jpg",
                    }
                }
            },
        },
        404: {
            "description": "Output image not found",
            "content": {"application/json": {"example": {"error": "Output image not found"}}},
        },
    },
    summary="Delete output image",
    description="Delete a specific output image file from the outputs directory. Use this to manage storage by removing unwanted or old generated images.",
    operation_id="delete_output_image",
    tags=["Outputs"],
)
async def delete_output(
    filename: str, settings: Settings = Depends(get_settings)
) -> DeleteResponse:
    """Delete a specific output image."""
    try:
        output_dir = Path(settings.output_dir)
        output_path = output_dir / filename

        if not output_path.exists() or not output_path.is_file():
            raise HTTPException(status_code=404, detail="Output image not found")

        output_path.unlink()
        return DeleteResponse(message="Output image deleted", deleted_file=filename)
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error deleting file: {e}")


@router.delete(
    "/outputs/",
    response_model=DeleteResponse,
    responses={
        200: {
            "description": "All output images deleted",
            "content": {
                "application/json": {
                    "example": {"message": "All output images deleted", "deleted_file": "all"}
                }
            },
        }
    },
    summary="Delete all output images",
    description="Delete all generated output images from the outputs directory. Use with caution - this action cannot be undone.",
    operation_id="delete_all_outputs",
    tags=["Outputs"],
)
async def delete_all_outputs(
    confirm: bool = Query(..., description="Must be set to true to confirm deletion of all files"),
    settings: Settings = Depends(get_settings),
) -> DeleteResponse:
    """Delete all output images."""
    if not confirm:
        raise HTTPException(status_code=400, detail="Set confirm=true to delete all output images")

    try:
        output_dir = Path(settings.output_dir)
        if not output_dir.exists():
            return DeleteResponse(message="No output images to delete", deleted_file="none")

        deleted_count = 0
        for f in output_dir.iterdir():
            if f.is_file() and f.suffix.lower() in (".jpg", ".jpeg", ".png", ".webp"):
                f.unlink()
                deleted_count += 1

        return DeleteResponse(
            message=f"Deleted all output images ({deleted_count} files)", deleted_file="all"
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error deleting files: {e}")
