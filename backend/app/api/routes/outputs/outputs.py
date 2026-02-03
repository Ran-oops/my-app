from fastapi import APIRouter, HTTPException, Depends
from fastapi.responses import FileResponse
from pathlib import Path
from app.core.config import Settings, get_settings

router = APIRouter()


@router.get("/outputs/{filename}")
async def get_output(filename: str, settings: Settings = Depends(get_settings)):
    """Serve generated style transfer result images."""
    try:
        output_dir = Path(settings.output_dir)
        output_path = output_dir / filename

        if not output_path.exists():
            raise HTTPException(status_code=404, detail="Output image not found")

        # Check if it's actually a file
        if not output_path.is_file():
            raise HTTPException(status_code=404, detail="Output image not found")

        return FileResponse(output_path)
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error serving file: {e}")


@router.get("/outputs/")
async def list_outputs(settings: Settings = Depends(get_settings)):
    """List all available output images."""
    try:
        output_dir = Path(settings.output_dir)
        if not output_dir.exists():
            return {"outputs": [], "count": 0}

        output_files = [
            {"filename": f.name, "size": f.stat().st_size}
            for f in output_dir.iterdir()
            if f.is_file() and f.suffix.lower() in (".jpg", ".jpeg", ".png", ".webp")
        ]

        return {
            "outputs": sorted(output_files, key=lambda x: x["filename"], reverse=True),
            "count": len(output_files)
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error listing outputs: {e}")
