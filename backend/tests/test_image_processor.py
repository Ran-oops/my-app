import pytest
from PIL import Image
import io
from app.models.image_processor import ImageProcessor
from app.core.config import get_settings


@pytest.fixture
def processor():
    """Create image processor instance."""
    return ImageProcessor(get_settings())


@pytest.fixture
def valid_image():
    """Create a valid test image."""
    img = Image.new("RGB", (512, 512), color="red")
    img_io = io.BytesIO()
    img.save(img_io, format="JPEG")
    img_io.seek(0)
    return img_io


def test_accepts_valid_image_format(processor, valid_image):
    """Test that valid image formats are accepted."""
    result = processor.validate_format(valid_image, "image/jpeg")
    assert result is True


def test_rejects_invalid_image_format(processor):
    """Test that invalid image formats are rejected."""
    img_io = io.BytesIO(b"fake content")
    result = processor.validate_format(img_io, "image/gif")
    assert result is False


def test_resizes_large_image(processor, tmp_path):
    """Test that large images are resized correctly."""
    # Create image larger than max_dimension (4096)
    img = Image.new("RGB", (5000, 3000), color="blue")
    result = processor.preprocess_image(img)
    # Should be resized to fit within 4096x4096
    max_dim = max(result.size)
    assert max_dim <= 4096


def test_converts_to_rgb(processor):
    """Test that images are converted to RGB."""
    img = Image.new("RGBA", (512, 512), color="red")
    result = processor.preprocess_image(img)
    assert result.mode == "RGB"
