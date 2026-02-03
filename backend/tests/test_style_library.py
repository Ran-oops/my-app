import pytest
from pathlib import Path
from PIL import Image
from app.models.style_library import StyleLibrary
from app.core.config import get_settings


@pytest.fixture
def settings():
    return get_settings()


@pytest.fixture
def library(tmp_path, settings):
    """Create style library with temp dir."""
    settings.styles_dir = str(tmp_path / "styles")
    return StyleLibrary(settings)


def test_list_styles_empty(library):
    """Test listing styles when library is empty."""
    styles = library.list_styles()
    assert styles == []


def test_add_style(library, tmp_path):
    """Test adding a new style."""
    style_img = Image.new("RGB", (512, 512), color="purple")
    style_path = tmp_path / "test_style.jpg"
    style_img.save(style_path)

    library.add_style("oil_painting", str(style_path), tags=["classic", "art"])

    styles = library.list_styles()
    assert len(styles) == 1
    assert styles[0]["name"] == "oil_painting"


def test_get_style(library):
    """Test retrieving a specific style."""
    styles = library.list_styles()
    if not styles:
        assert library.get_style("nonexistent") is None
    else:
        style = library.get_style(styles[0]["name"])
        assert style is not None


def test_remove_style(library, tmp_path):
    """Test removing a style."""
    # First add a style
    style_img = Image.new("RGB", (512, 512), color="green")
    style_path = tmp_path / "to_remove.jpg"
    style_img.save(style_path)

    library.add_style("temporary_style", str(style_path))

    # Verify it exists
    assert library.get_style("temporary_style") is not None

    # Remove it
    result = library.remove_style("temporary_style")
    assert result is True

    # Verify it's gone
    assert library.get_style("temporary_style") is None
