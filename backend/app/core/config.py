from pydantic_settings import BaseSettings
from functools import lru_cache


class Settings(BaseSettings):
    """Application settings."""

    # Directories
    upload_dir: str = "./uploads"
    output_dir: str = "./outputs"
    styles_dir: str = "./styles"

    # Upload constraints
    max_upload_size: int = 10485760  # 10MB
    allowed_extensions: list[str] = ["jpg", "jpeg", "png", "webp"]

    # Image constraints
    min_dimension: int = 100
    max_dimension: int = 4096
    default_resolution: int = 768

    # Model settings
    model_id: str = "runwayml/stable-diffusion-v1-5"
    device: str = "cuda"  # or "cpu"

    # NIM API settings
    use_nim: bool = True  # Use NVIDIA NIM API instead of local model
    nim_api_url: str = (
        "https://ai.api.nvidia.com/v1/genai/stabilityai/stable-diffusion-3-medium"
    )
    nim_api_key: str = ""  # Set via environment variable NIM_API_KEY

    # Style transfer defaults
    default_strength: float = 0.75
    default_guidance_scale: float = 7.5
    default_steps: int = 50

    # Processing
    timeout: int = 60  # seconds


@lru_cache()
def get_settings() -> Settings:
    """Get cached settings instance."""
    return Settings()
