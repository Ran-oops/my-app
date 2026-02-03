from pydantic_settings import BaseSettings, SettingsConfigDict
from pydantic import field_validator, model_validator
from functools import lru_cache
from typing import Optional, Union, Literal


class Settings(BaseSettings):
    """Application configuration settings with validation."""

    model_config = SettingsConfigDict(
        env_file=".env", env_file_encoding="utf-8", case_sensitive=False, extra="ignore"
    )

    upload_dir: str = "./uploads"
    output_dir: str = "./outputs"
    styles_dir: str = "./styles"

    max_upload_size: int = 10485760
    allowed_extensions: Union[str, list[str]] = ["jpg", "jpeg", "png", "webp"]

    min_dimension: int = 100
    max_dimension: int = 4096
    default_resolution: int = 768

    model_id: str = "runwayml/stable-diffusion-v1-5"
    device: str = "cpu"

    use_nim: bool = True
    nim_api_url: str = "https://ai.api.nvidia.com/v1/genai/stabilityai/stable-diffusion-3-medium"
    nim_api_key: Optional[str] = None

    default_strength: float = 0.75
    default_guidance_scale: float = 7.5
    default_steps: int = 50

    timeout: int = 60

    rate_limit_enabled: bool = True
    rate_limit_per_minute: int = 60
    rate_limit_per_hour: int = 1000
    rate_limit_strategy: Literal["fixed-window", "sliding-window", "token-bucket"] = (
        "sliding-window"
    )

    @field_validator("max_upload_size")
    @classmethod
    def validate_max_upload_size(cls, v: int) -> int:
        if v < 1024:
            raise ValueError("max_upload_size must be at least 1KB (1024 bytes)")
        if v > 104857600:
            raise ValueError("max_upload_size must not exceed 100MB (104857600 bytes)")
        return v

    @field_validator("allowed_extensions")
    @classmethod
    def validate_allowed_extensions(cls, v: Union[str, list[str]]) -> list[str]:
        if isinstance(v, str):
            v = [ext.strip().lower() for ext in v.split(",")]

        if not v:
            raise ValueError("allowed_extensions cannot be empty")

        valid_image_extensions = {"jpg", "jpeg", "png", "gif", "webp", "bmp", "tiff", "tif"}
        for ext in v:
            if ext.lower() not in valid_image_extensions:
                raise ValueError(
                    f"Invalid image extension: {ext}. "
                    f"Valid extensions: {', '.join(sorted(valid_image_extensions))}"
                )
        return [ext.lower() for ext in v]

    @field_validator("min_dimension", "max_dimension", "default_resolution")
    @classmethod
    def validate_dimensions(cls, v: int, info) -> int:
        field_name = info.field_name
        if v < 64:
            raise ValueError(f"{field_name} must be at least 64px")
        if v > 8192:
            raise ValueError(f"{field_name} must not exceed 8192px")
        return v

    @field_validator("device")
    @classmethod
    def validate_device(cls, v: str) -> str:
        if v not in ["cpu", "cuda"]:
            raise ValueError('device must be either "cpu" or "cuda"')
        return v

    @field_validator("nim_api_url")
    @classmethod
    def validate_nim_api_url(cls, v: str) -> str:
        if not v.startswith(("http://", "https://")):
            raise ValueError("nim_api_url must start with http:// or https://")
        return v.rstrip("/")

    @field_validator("default_strength")
    @classmethod
    def validate_strength(cls, v: float) -> float:
        if not 0.0 <= v <= 1.0:
            raise ValueError("default_strength must be between 0.0 and 1.0")
        return v

    @field_validator("default_guidance_scale")
    @classmethod
    def validate_guidance_scale(cls, v: float) -> float:
        if not 1.0 <= v <= 20.0:
            raise ValueError("default_guidance_scale must be between 1.0 and 20.0")
        return v

    @field_validator("default_steps")
    @classmethod
    def validate_steps(cls, v: int) -> int:
        if not 10 <= v <= 150:
            raise ValueError("default_steps must be between 10 and 150")
        return v

    @field_validator("timeout")
    @classmethod
    def validate_timeout(cls, v: int) -> int:
        if v < 1:
            raise ValueError("timeout must be at least 1 second")
        if v > 600:
            raise ValueError("timeout must not exceed 600 seconds (10 minutes)")
        return v

    @model_validator(mode="after")
    def validate_dimensions_order(self) -> "Settings":
        if self.min_dimension >= self.max_dimension:
            raise ValueError(
                f"min_dimension ({self.min_dimension}) must be less than "
                f"max_dimension ({self.max_dimension})"
            )
        if not (self.min_dimension <= self.default_resolution <= self.max_dimension):
            raise ValueError(
                f"default_resolution ({self.default_resolution}) must be between "
                f"min_dimension ({self.min_dimension}) and max_dimension ({self.max_dimension})"
            )
        return self

    @field_validator("rate_limit_per_minute")
    @classmethod
    def validate_rate_limit_minute(cls, v: int) -> int:
        if v < 1:
            raise ValueError("rate_limit_per_minute must be at least 1")
        if v > 1000:
            raise ValueError("rate_limit_per_minute must not exceed 1000")
        return v

    @field_validator("rate_limit_per_hour")
    @classmethod
    def validate_rate_limit_hour(cls, v: int) -> int:
        if v < 1:
            raise ValueError("rate_limit_per_hour must be at least 1")
        if v > 10000:
            raise ValueError("rate_limit_per_hour must not exceed 10000")
        return v

    @model_validator(mode="after")
    def validate_nim_config(self) -> "Settings":
        if self.use_nim and not self.nim_api_key:
            raise ValueError(
                "NIM_API_KEY is required when use_nim=True. "
                "Get it from: https://build.nvidia.com/ and add to .env file"
            )
        return self


@lru_cache()
def get_settings() -> Settings:
    """Get cached settings instance."""
    return Settings()
