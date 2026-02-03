"""NIM Style Transfer Engine using NVIDIA NIM API."""

import os
import base64
import time
from typing import Optional
import httpx
from PIL import Image
from io import BytesIO
from app.core.config import Settings


class NIMStyleTransferEngine:
    """Style transfer using NVIDIA NIM img2img API."""

    def __init__(self, settings: Settings) -> None:
        self.settings = settings
        self.api_url = os.getenv(
            "NIM_API_URL",
            "https://ai.api.nvidia.com/v1/genai/stabilityai/stable-diffusion-3-medium"
        )
        self.api_key = os.getenv("NIM_API_KEY", "")
        self.timeout = settings.timeout

    def apply_style(
        self,
        source_image: Image.Image,
        style_prompt: str,
        strength: Optional[float] = None,
        guidance_scale: Optional[float] = None,
        num_steps: Optional[int] = None,
        width: Optional[int] = None,
        height: Optional[int] = None,
    ) -> Image.Image:
        """Apply style transfer to source image using NIM API."""
        # Use defaults if not provided
        strength = strength or self.settings.default_strength
        guidance_scale = guidance_scale or self.settings.default_guidance_scale
        num_steps = num_steps or self.settings.default_steps

        # Clamp strength to [0, 1]
        strength = max(0.0, min(1.0, strength))

        # Convert image to base64
        buffered = BytesIO()
        source_image.save(buffered, format="JPEG", quality=95)
        img_bytes = buffered.getvalue()
        img_base64 = base64.b64encode(img_bytes).decode()

        # Prepare request
        headers = {
            "Authorization": f"Bearer {self.api_key}",
            "Content-Type": "application/json",
        }

        payload = {
            "prompt": style_prompt,
            "image": f"data:image/jpeg;base64,{img_base64}",
            "strength": strength,
            "guidance_scale": guidance_scale,
            "steps": num_steps,
        }

        # Add optional dimensions if specified
        if width and height:
            payload["width"] = width
            payload["height"] = height

        # Call NIM API
        response = httpx.post(
            self.api_url,
            headers=headers,
            json=payload,
            timeout=self.timeout + 30,  # Add buffer for network time
        )

        if response.status_code != 200:
            error_msg = response.text
            raise Exception(f"NIM API error: {response.status_code} - {error_msg}")

        result = response.json()

        # Parse response
        if "images" not in result or not result["images"]:
            raise Exception("NIM API returned no images")

        # Decode and return image
        result_base64 = result["images"][0]["base64"]
        img_data = base64.b64decode(result_base64)
        result_image = Image.open(BytesIO(img_data))

        return result_image

    def apply_style_from_image(
        self,
        source_image: Image.Image,
        style_image: Image.Image,
        strength: Optional[float] = None,
    ) -> Image.Image:
        """Apply style from a reference image using img2img.

        Note: NIM img2img currently uses text prompts. The style image approach
        would need a different implementation (e.g., using a style transfer prompt).
        """
        # For now, use a generic style prompt
        strength = strength or self.settings.default_strength
        return self.apply_style(
            source_image,
            "Apply artistic style transformation",
            strength=strength,
        )

    def check_health(self) -> dict[str, any]:
        """Check if NIM API is accessible."""
        if not self.api_key:
            return {
                "status": "error",
                "message": "NIM API key not configured",
                "api_available": False,
            }

        try:
            # Simple test call
            test_headers = {
                "Authorization": f"Bearer {self.api_key}",
                "Content-Type": "application/json",
            }

            # Use a minimal test payload
            test_payload = {
                "prompt": "test",
                "steps": 1,
                "strength": 0.01,
                # Minimal image for test
                "image": "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAAEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQH/2wBDAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQH/wAARCADIAMgDASIAAhEBAxEB/8QAFgABAQEAAAAAAAAAAAAAAAAAAAQAAAP/EABQBAQAAAAAAAAAAAAAAAAAAAAD/2gAIAQEAAAMGBwAAAAAAAAAAAAEAAgQFAAH/xAAaEAACAgMAAAAAAAAAAAAAAAAABCECAwAERAv/2gAIAQEAAD8AV//EABQRAQAAAAAAAAAAAAAAAAAAESAv/2gAIAQIBAT8Af//EABQRAQAAAAAAAAAAAAAAAAAAESAv/aAAgBAQABPyA//EABQQAQAAAAAAAAAAAAAAAAAAESAv/aAAgBAQABPyA//Z",
            }

            test_response = httpx.post(
                self.api_url,
                headers=test_headers,
                json=test_payload,
                timeout=10,
            )

            if test_response.status_code == 200:
                return {
                    "status": "healthy",
                    "message": "NIM API is accessible",
                    "api_available": True,
                }
            else:
                return {
                    "status": "error",
                    "message": f"NIM API returned {test_response.status_code}",
                    "api_available": False,
                }

        except httpx.TimeoutException:
            return {
                "status": "error",
                "message": "NIM API request timeout",
                "api_available": False,
            }
        except Exception as e:
            return {
                "status": "error",
                "message": f"NIM API connection error: {str(e)}",
                "api_available": False,
            }
