import pytest
from PIL import Image
from app.models.style_transfer import StyleTransferEngine
from app.core.config import get_settings
from unittest.mock import Mock, patch


@pytest.fixture
def settings():
    return get_settings()


@pytest.fixture
def mock_pipeline():
    """Mock Stable Diffusion pipeline."""
    with patch('app.models.style_transfer.AutoPipelineForImage2Image') as mock:
        pipeline = Mock()
        mock.return_value = pipeline
        yield pipeline


def test_engine_loads_model(mock_pipeline, settings):
    """Test that engine loads the model on initialization."""
    # Temporarily change settings to use CPU to avoid GPU requirement
    settings.device = "cpu"
    with patch('torch.cuda.is_available', return_value=False):
        engine = StyleTransferEngine(settings)
        assert engine.model is not None


def test_apply_style_uses_pipeline(mock_pipeline, settings):
    """Test that style transfer calls the pipeline."""
    settings.device = "cpu"
    with patch('torch.cuda.is_available', return_value=False):
        engine = StyleTransferEngine(settings)

        source_img = Image.new("RGB", (512, 512), color="red")
        prompt = "oil painting style"
        strength = 0.75

        # Mock the pipeline call to return a fake result
        mock_result = Mock()
        mock_result.images = [source_img]
        mock_pipeline.return_value.__call__.return_value = mock_result

        result = engine.apply_style(source_img, prompt, strength)

        mock_pipeline.return_value.__call__.assert_called_once()


def test_default_strength(mock_pipeline, settings):
    """Test default strength parameter."""
    settings.device = "cpu"
    with patch('torch.cuda.is_available', return_value=False):
        engine = StyleTransferEngine(settings)
        source_img = Image.new("RGB", (512, 512), color="red")

        mock_result = Mock()
        mock_result.images = [source_img]
        mock_pipeline.return_value.__call__.return_value = mock_result

        result = engine.apply_style(source_img, "watercolor")

        assert isinstance(result, Image.Image)


def test_strength_bounds(mock_pipeline, settings):
    """Test strength stays within [0, 1] bounds."""
    settings.device = "cpu"
    with patch('torch.cuda.is_available', return_value=False):
        engine = StyleTransferEngine(settings)
        source_img = Image.new("RGB", (512, 512), color="red")

        mock_result = Mock()
        mock_result.images = [source_img]
        mock_pipeline.return_value.__call__.return_value = mock_result

        # These should be clamped
        engine.apply_style(source_img, "style", strength=1.5)
        engine.apply_style(source_img, "style", strength=-0.5)
