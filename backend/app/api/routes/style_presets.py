from fastapi import APIRouter, HTTPException, Depends
from typing import Optional
from app.core.config import Settings, get_settings
from app.models.style_preset import (
    PresetCreateRequest,
    PresetListResponse,
    PresetUpdateRequest,
    StylePreset,
)
from app.models.style_preset_manager import StylePresetManager

router = APIRouter()


def get_preset_manager(settings: Settings = Depends(get_settings)) -> StylePresetManager:
    """Dependency for getting preset manager instance."""
    return StylePresetManager(settings)


@router.get(
    "",
    response_model=PresetListResponse,
    summary="List all style presets",
    description="Get all style presets with optional filtering by public status, style, or search term.",
)
def list_presets(
    is_public: Optional[bool] = None,
    style_id: Optional[str] = None,
    search: Optional[str] = None,
    page: int = 1,
    page_size: int = 20,
    manager: StylePresetManager = Depends(get_preset_manager),
) -> PresetListResponse:
    presets = manager.list_presets(is_public=is_public, style_id=style_id, search=search)
    total = len(presets)
    start = (page - 1) * page_size
    end = start + page_size
    paginated = presets[start:end]

    return PresetListResponse(
        presets=paginated,
        total=total,
        page=page,
        page_size=page_size,
    )


@router.post(
    "",
    response_model=StylePreset,
    summary="Create a new style preset",
    description="Create a new style preset from current style transfer settings.",
)
def create_preset(
    request: PresetCreateRequest,
    manager: StylePresetManager = Depends(get_preset_manager),
) -> StylePreset:
    return manager.create_preset(request)


@router.get(
    "/{preset_id}",
    response_model=StylePreset,
    summary="Get a style preset",
    description="Get details of a specific style preset by ID.",
)
def get_preset(
    preset_id: str,
    manager: StylePresetManager = Depends(get_preset_manager),
) -> StylePreset:
    preset = manager.get_preset(preset_id)
    if not preset:
        raise HTTPException(status_code=404, detail=f"Preset '{preset_id}' not found")
    return preset


@router.put(
    "/{preset_id}",
    response_model=StylePreset,
    summary="Update a style preset",
    description="Update an existing style preset's name, description, parameters, or public status.",
)
def update_preset(
    preset_id: str,
    request: PresetUpdateRequest,
    manager: StylePresetManager = Depends(get_preset_manager),
) -> StylePreset:
    preset = manager.update_preset(preset_id, request)
    if not preset:
        raise HTTPException(status_code=404, detail=f"Preset '{preset_id}' not found")
    return preset


@router.delete(
    "/{preset_id}",
    summary="Delete a style preset",
    description="Permanently delete a style preset.",
)
def delete_preset(
    preset_id: str,
    manager: StylePresetManager = Depends(get_preset_manager),
):
    success = manager.delete_preset(preset_id)
    if not success:
        raise HTTPException(status_code=404, detail=f"Preset '{preset_id}' not found")
    return {"message": f"Preset '{preset_id}' deleted successfully"}


@router.get(
    "/stats",
    summary="Get preset statistics",
    description="Get statistics about style presets including total count and distribution.",
)
def get_preset_stats(
    manager: StylePresetManager = Depends(get_preset_manager),
):
    return manager.get_preset_stats()
