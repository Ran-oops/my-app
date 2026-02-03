from PIL import Image
import torch
from diffusers.pipelines.auto_pipeline import AutoPipelineForImage2Image
from app.core.config import Settings


class StyleTransferEngine:
    """Style transfer using Stable Diffusion img2img."""

    def __init__(self, settings: Settings) -> None:
        self.settings = settings
        self.model = self._load_model()

    def _load_model(self):
        """Load Stable Diffusion pipeline."""
        device = "cuda" if torch.cuda.is_available() else self.settings.device
        return AutoPipelineForImage2Image.from_pretrained(
            self.settings.model_id,
            torch_dtype=torch.float16 if device == "cuda" else torch.float32,
        ).to(device)

    def apply_style(
        self,
        source_image: Image.Image,
        style_prompt: str,
        strength: float | None = None,
        guidance_scale: float | None = None,
        num_steps: int | None = None,
    ) -> Image.Image:
        """Apply style transfer to source image."""
        # Use defaults if not provided
        strength = strength or self.settings.default_strength
        guidance_scale = guidance_scale or self.settings.default_guidance_scale
        num_steps = num_steps or self.settings.default_steps

        # Clamp strength to [0, 1]
        strength = max(0.0, min(1.0, strength))

        # Run pipeline
        result = self.model(
            prompt=style_prompt,
            image=source_image,
            strength=strength,
            guidance_scale=guidance_scale,
            num_inference_steps=num_steps,
        )

        return result.images[0]

    def apply_style_from_image(
        self,
        source_image: Image.Image,
        style_image: Image.Image,
        strength: float | None = None,
    ) -> Image.Image:
        """Apply style from a reference image using img2img."""
        strength = strength or self.settings.default_strength

        # Use style image as input for img2img
        result = self.model(
            image=source_image,
            strength=strength,
            num_inference_steps=self.settings.default_steps,
        )

        return result.images[0]
