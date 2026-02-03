"""Style transfer routes."""

from fastapi import APIRouter, Body
from pydantic import BaseModel

router = APIRouter()


class StyleTransferRequest(BaseModel):
    """Style transfer request model."""
    image_id: str
    style_id: str
    strength: float = 0.75


@router.post("/transfer")
async def transfer_style(request: StyleTransferRequest) -> dict[str, str]:
    """Apply style transfer to an image."""
    # TODO: Implement style transfer logic
    return {
        "message": "Style transfer endpoint - to be implemented",
        "image_id": request.image_id,
        "style_id": request.style_id,
    }
