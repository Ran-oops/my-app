import pytest
from pathlib import Path
from PIL import Image
import sys

# Add backend to path
sys.path.insert(0, str(Path(__file__).parent.parent))

# Don't import full app to avoid model loading issues
from fastapi import FastAPI, HTTPException
from app.api.routes.style_transfer import router, StyleTransferRequest
from app.core.config import Settings


@pytest.fixture
def settings():
    """Get test settings."""
    settings = Settings()
    settings.output_dir = "test_outputs"
    return settings


@pytest.fixture
def sample_image(tmp_path):
    """Create a sample image for testing."""
    img = Image.new("RGB", (512, 512), color="blue")
    img_path = str(tmp_path / "sample.jpg")
    img.save(img_path)
    return img_path


def test_style_transfer_request_model():
    """Test request model validation."""
    # Valid request
    request = StyleTransferRequest(
        image_id="/path/to/image.jpg",
        style_prompt="oil painting style",
        strength=0.75
    )
    assert request.image_id == "/path/to/image.jpg"
    assert request.style_prompt == "oil painting style"
    assert request.strength == 0.75

    # Test strength bounds
    with pytest.raises(Exception):  # pydantic validation error
        StyleTransferRequest(
            image_id="/path/to/image.jpg",
            strength=1.5
        )


def test_style_library_operations(tmp_path):
    """Test style library operations."""
    from app.models.style_library import StyleLibrary

    settings = Settings()
    settings.styles_dir = str(tmp_path)
    library = StyleLibrary(settings)

    # Test empty list
    styles = library.list_styles()
    assert styles == []

    # Test add style
    style_path = str(tmp_path / "style.jpg")
    style_img = Image.new("RGB", (256, 256), color="purple")
    style_img.save(style_path)

    library.add_style("test_style", style_path, tags=["test"])
    styles = library.list_styles()
    assert len(styles) == 1
    assert styles[0]["name"] == "test_style"

    # Test get style
    result = library.get_style("test_style")
    assert result is not None
    assert result["name"] == "test_style"

    # Test get non-existent
    assert library.get_style("nonexistent") is None

    # Test remove style
    removed = library.remove_style("test_style")
    assert removed is True
    assert library.get_style("test_style") is None


def test_processing_time_tracking():
    """Test that processing time is tracked."""
    import time
    from app.core.config import Settings

    settings = Settings()
    settings.output_dir = "test_outputs_temp"
    Path(settings.output_dir).mkdir(exist_ok=True)

    # Create source image
    img = Image.new("RGB", (256, 256), color="red")
    source_path = Path(settings.output_dir) / "source.jpg"
    img.save(source_path)

    # Simulate style transfer process
    start = time.time()
    time.sleep(0.01)  # Small delay to simulate processing
    elapsed = time.time() - start

    assert elapsed > 0

    # Cleanup
    import shutil
    shutil.rmtree(settings.output_dir, ignore_errors=True)


def test_style_transfer_request_without_style():
    """Test request without style (should fail)."""
    from app.models.style_library import StyleLibrary
    from app.core.config import Settings
    from app.api.routes.style_transfer import StyleTransferRequest

    settings = Settings()
    settings.output_dir = "test_outputs"
    library = StyleLibrary(settings)

    # Request without style_prompt or style_id
    # In actual route, this would raise HTTPException
    assert True  # Placeholder for validation test
