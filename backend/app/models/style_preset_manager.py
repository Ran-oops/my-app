import json
import uuid
from datetime import datetime
from pathlib import Path
from typing import Optional, List, Dict, Any
from app.core.config import Settings, get_settings
from app.models.style_preset import (
    PresetCreateRequest,
    PresetUpdateRequest,
    StylePreset,
)


class StylePresetManager:
    """
    Manages style preset storage and operations.

    Uses JSON file storage in backend/data/presets/ directory.
    Each preset is stored as a separate JSON file named by its ID.
    """

    def __init__(self, settings: Settings):
        self.settings = settings
        self.presets_dir = Path("./data/presets")
        self.presets_dir.mkdir(parents=True, exist_ok=True)

    def _get_preset_path(self, preset_id: str) -> Path:
        """Get the file path for a preset JSON file."""
        return self.presets_dir / f"{preset_id}.json"

    def _load_preset(self, preset_id: str) -> Optional[StylePreset]:
        """Load a single preset from disk."""
        path = self._get_preset_path(preset_id)
        if not path.exists():
            return None
        try:
            with path.open("r") as f:
                data = json.load(f)
                data["created_at"] = datetime.fromisoformat(data["created_at"])
                data["updated_at"] = datetime.fromisoformat(data["updated_at"])
                return StylePreset(**data)
        except Exception as e:
            print(f"Error loading preset {preset_id}: {e}")
            return None

    def _save_preset(self, preset: StylePreset) -> bool:
        """Save a preset to disk."""
        path = self._get_preset_path(preset.id)
        try:
            with path.open("w") as f:
                json.dump(preset.dict(), f, indent=2, default=str)
            return True
        except Exception as e:
            print(f"Error saving preset {preset.id}: {e}")
            return False

    def create_preset(self, request: PresetCreateRequest) -> StylePreset:
        """Create a new style preset."""
        preset_id = f"preset-{uuid.uuid4().hex[:12]}"
        now = datetime.now()

        preset = StylePreset(
            id=preset_id,
            name=request.name,
            description=request.description,
            style_id=request.style_id,
            style_name=request.style_name,
            parameters=request.parameters
            or {
                "strength": 0.75,
                "guidance_scale": 7.5,
                "steps": 50,
            },
            created_at=now,
            updated_at=now,
            is_public=request.is_public,
        )

        self._save_preset(preset)
        return preset

    def get_preset(self, preset_id: str) -> Optional[StylePreset]:
        """Get a preset by ID."""
        return self._load_preset(preset_id)

    def list_presets(
        self,
        is_public: Optional[bool] = None,
        style_id: Optional[str] = None,
        search: Optional[str] = None,
    ) -> List[StylePreset]:
        """List all presets with optional filters."""
        presets = []
        for file_path in self.presets_dir.glob("*.json"):
            preset = self._load_preset(file_path.stem)
            if preset:
                if is_public is not None and preset.is_public != is_public:
                    continue
                if style_id is not None and preset.style_id != style_id:
                    continue
                if search:
                    search_lower = search.lower()
                    if (
                        search_lower not in preset.name.lower()
                        and (preset.description or "").lower().find(search_lower) == -1
                    ):
                        continue
                presets.append(preset)

        return sorted(presets, key=lambda p: p.updated_at, reverse=True)

    def update_preset(self, preset_id: str, request: PresetUpdateRequest) -> Optional[StylePreset]:
        """Update an existing preset."""
        preset = self._load_preset(preset_id)
        if not preset:
            return None

        update_data = request.dict(exclude_unset=True)
        for key, value in update_data.items():
            setattr(preset, key, value)
        preset.updated_at = datetime.now()

        if self._save_preset(preset):
            return preset
        return None

    def delete_preset(self, preset_id: str) -> bool:
        """Delete a preset."""
        path = self._get_preset_path(preset_id)
        if path.exists():
            path.unlink()
            return True
        return False

    def apply_preset(
        self, preset_id: str, override_parameters: Optional[Dict[str, Any]] = None
    ) -> Optional[Dict[str, Any]]:
        """
        Get preset parameters with optional overrides.

        Returns the parameters that should be used for style transfer.
        """
        preset = self._load_preset(preset_id)
        if not preset:
            return None

        parameters = preset.parameters.copy()
        if override_parameters:
            parameters.update(override_parameters)

        return {
            "style_id": preset.style_id,
            "style_name": preset.style_name,
            "parameters": parameters,
        }

    def get_preset_count(self) -> int:
        """Get total number of presets."""
        return len(list(self.presets_dir.glob("*.json")))

    def get_preset_stats(self) -> Dict[str, Any]:
        """Get statistics about presets."""
        presets = self.list_presets()
        total = len(presets)
        public = sum(1 for p in presets if p.is_public)
        private = total - public

        by_style: Dict[str, int] = {}
        for preset in presets:
            by_style[preset.style_name] = by_style.get(preset.style_name, 0) + 1

        return {
            "total": total,
            "public": public,
            "private": private,
            "by_style": by_style,
        }
