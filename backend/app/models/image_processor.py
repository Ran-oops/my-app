from PIL import Image
import io
from pathlib import Path
from app.core.config import Settings


class ImageProcessor:
    """Handle image validation and preprocessing."""

    def __init__(self, settings: Settings) -> None:
        self.settings = settings

    def validate_format(self, file_content: io.BytesIO, content_type: str) -> bool:
        """Validate image format."""
        if not content_type.startswith("image/"):
            return False

        ext = content_type.split("/")[-1]
        return ext.lower() in self.settings.allowed_extensions

    def preprocess_image(self, image: Image.Image) -> Image.Image:
        """Preprocess image for model input."""
        # Convert to RGB
        if image.mode not in ("RGB", "L"):
            image = image.convert("RGB")

        # Resize if necessary
        max_dim = max(image.size)
        if max_dim > self.settings.max_dimension:
            scale = self.settings.max_dimension / max_dim
            width, height = image.size
            new_size = (int(width * scale), int(height * scale))
            image = image.resize(new_size, Image.Resampling.LANCZOS)

        return image

    def save_uploaded_image(self, file_content: io.BytesIO, filename: str) -> str:
        """Save uploaded image to uploads directory."""
        Path(self.settings.upload_dir).mkdir(parents=True, exist_ok=True)

        image = Image.open(file_content)
        image_id = f"{hash(file_content.getvalue())}_{filename}"
        output_path = Path(self.settings.upload_dir) / image_id

        image.save(output_path, format="JPEG", quality=95)
        return str(output_path)
