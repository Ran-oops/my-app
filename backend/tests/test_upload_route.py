import pytest
from fastapi.testclient import TestClient
from io import BytesIO
from PIL import Image
import sys
from pathlib import Path

# Add backend to path
sys.path.insert(0, str(Path(__file__).parent.parent))

# Import app differently to avoid model loading issues
from app.main import app


@pytest.fixture
def client():
    """Create test client."""
    return TestClient(app)


@pytest.fixture
def valid_image() -> BytesIO:
    """Create a valid test image."""
    img = Image.new("RGB", (512, 512), color="red")
    img_io = BytesIO()
    img.save(img_io, format="JPEG")
    img_io.seek(0)
    return img_io


def test_upload_valid_image(client, valid_image):
    """Test uploading a valid image."""
    response = client.post(
        "/api/upload",
        files={"file": ("test.jpg", valid_image, "image/jpeg")}
    )

    assert response.status_code == 200
    data = response.json()
    assert "image_id" in data or "message" in data
    assert "filename" in data
    assert "size" in data


def test_upload_png_format(client, valid_image):
    """Test uploading PNG format."""
    img = Image.new("RGB", (256, 256), color="blue")
    img_io = BytesIO()
    img.save(img_io, format="PNG")
    img_io.seek(0)

    response = client.post(
        "/api/upload",
        files={"file": ("test.png", img_io, "image/png")}
    )

    assert response.status_code == 200


def test_upload_invalid_format(client):
    """Test uploading invalid format."""
    response = client.post(
        "/api/upload",
        files={"file": ("test.txt", BytesIO(b"not an image"), "text/plain")}
    )

    assert response.status_code == 400
    assert "Invalid image format" in response.json()["detail"]


def test_upload_large_file(client):
    """Test uploading file that's too large."""
    # Create a fake large file
    large_content = BytesIO(b"x" * 20 * 1024 * 1024)  # 20MB
    response = client.post(
        "/api/upload",
        files={"file": ("large.jpg", large_content, "image/jpeg")}
    )

    assert response.status_code == 413
    assert "File too large" in response.json()["detail"]


def test_health_check(client):
    """Test health check endpoint."""
    response = client.get("/")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "ok"
