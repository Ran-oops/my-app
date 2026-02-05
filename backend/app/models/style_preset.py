from datetime import datetime
from pydantic import BaseModel, Field, validator
from typing import Optional, Dict, Any


class StylePreset(BaseModel):
    """Style preset model for saving and reusing style transfer configurations."""

    id: str = Field(..., description="Unique preset identifier")
    name: str = Field(..., min_length=1, max_length=100, description="Preset name")
    description: Optional[str] = Field(None, max_length=500, description="Preset description")
    style_id: str = Field(..., description="Style library reference ID")
    style_name: str = Field(..., description="Style name for display")
    parameters: Dict[str, Any] = Field(
        default_factory=lambda: {
            "strength": 0.75,
            "guidance_scale": 7.5,
            "steps": 50,
        },
        description="Style transfer parameters",
    )
    created_at: datetime = Field(default_factory=datetime.now, description="Creation timestamp")
    updated_at: datetime = Field(default_factory=datetime.now, description="Last update timestamp")
    is_public: bool = Field(default=False, description="Whether preset is public/shared")

    @validator("parameters")
    def validate_parameters(cls, v: Dict[str, Any]) -> Dict[str, Any]:
        """Validate style transfer parameters."""
        if "strength" in v:
            strength = v["strength"]
            if not isinstance(strength, (int, float)) or not (0.0 <= strength <= 1.0):
                raise ValueError("strength must be between 0 and 1")
        if "guidance_scale" in v:
            guidance = v["guidance_scale"]
            if not isinstance(guidance, (int, float)) or not (1.0 <= guidance <= 20.0):
                raise ValueError("guidance_scale must be between 1 and 20")
        if "steps" in v:
            steps = v["steps"]
            if not isinstance(steps, int) or not (10 <= steps <= 100):
                raise ValueError("steps must be between 10 and 100")
        return v

    class Config:
        """Pydantic model configuration."""

        json_encoders = {
            datetime: lambda v: v.isoformat(),
        }


class PresetCreateRequest(BaseModel):
    """Request model for creating a new style preset."""

    name: str = Field(..., min_length=1, max_length=100)
    description: Optional[str] = Field(None, max_length=500)
    style_id: str
    style_name: str
    parameters: Optional[Dict[str, Any]] = None
    is_public: bool = False


class PresetUpdateRequest(BaseModel):
    """Request model for updating an existing preset."""

    name: Optional[str] = Field(None, min_length=1, max_length=100)
    description: Optional[str] = Field(None, max_length=500)
    parameters: Optional[Dict[str, Any]] = None
    is_public: Optional[bool] = None


class PresetListResponse(BaseModel):
    """Response model for preset list."""

    presets: list[StylePreset]
    total: int
    page: int = 1
    page_size: int = 20


class PresetApplyRequest(BaseModel):
    """Request model for applying a preset to an image."""

    image_path: str = Field(..., description="Path to the image file")
    override_parameters: Optional[Dict[str, Any]] = Field(
        None, description="Optional parameter overrides"
    )


class PresetExportResponse(BaseModel):
    """Response model for exporting a preset."""

    preset: StylePreset
    export_format: str = "json"
    exported_at: datetime = Field(default_factory=datetime.now)
