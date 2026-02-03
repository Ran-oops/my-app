from pathlib import Path
from typing import Any
import json
from app.core.config import Settings


class StyleLibrary:
    """Manage style presets and configurations."""

    def __init__(self, settings: Settings) -> None:
        self.settings = settings
        self.styles_dir = Path(settings.styles_dir)
        self.styles_dir.mkdir(parents=True, exist_ok=True)
        self.index_file = self.styles_dir / "index.json"
        self._ensure_index()

    def _ensure_index(self) -> None:
        """Ensure style index exists."""
        if not self.index_file.exists():
            self._save_index([])

    def _load_index(self) -> list[dict[str, Any]]:
        """Load style index."""
        if not self.index_file.exists():
            return []
        with open(self.index_file, "r") as f:
            return json.load(f)

    def _save_index(self, index: list[dict[str, Any]]) -> None:
        """Save style index."""
        with open(self.index_file, "w") as f:
            json.dump(index, f, indent=2)

    def list_styles(self) -> list[dict[str, Any]]:
        """List all available styles."""
        return self._load_index()

    def add_style(
        self,
        name: str,
        image_path: str,
        prompt: str | None = None,
        tags: list[str] | None = None,
    ) -> dict[str, Any]:
        """Add a new style to the library."""
        index = self._load_index()

        style = {
            "name": name,
            "image_path": image_path,
            "prompt": prompt or f"in the style of {name}",
            "tags": tags or [],
        }

        index.append(style)
        self._save_index(index)
        return style

    def get_style(self, name: str) -> dict[str, Any] | None:
        """Get a style by name."""
        index = self._load_index()
        for style in index:
            if style["name"] == name:
                return style
        return None

    def remove_style(self, name: str) -> bool:
        """Remove a style from the library."""
        index = self._load_index()
        original_length = len(index)
        index = [s for s in index if s["name"] != name]

        if len(index) < original_length:
            self._save_index(index)
            return True
        return False
