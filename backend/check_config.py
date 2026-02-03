#!/usr/bin/env python3
"""
Configuration checker for Visual Storyboard Backend
Verifies that all required environment variables are set correctly.
"""

import sys
from pathlib import Path

# Set UTF-8 encoding for Windows
if sys.platform == "win32":
    import io

    sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding="utf-8", errors="replace")
    sys.stderr = io.TextIOWrapper(sys.stderr.buffer, encoding="utf-8", errors="replace")


def check_env_file():
    """Check if .env file exists"""
    env_path = Path(__file__).parent / ".env"
    if not env_path.exists():
        return False, "[X] .env file not found. Run: cp .env.example .env"
    return True, "[OK] .env file exists"


def load_env_vars():
    """Load environment variables from .env file"""
    env_path = Path(__file__).parent / ".env"
    env_vars = {}

    try:
        with open(env_path, encoding="utf-8") as f:
            for line in f:
                line = line.strip()
                if line and not line.startswith("#") and "=" in line:
                    key, value = line.split("=", 1)
                    env_vars[key.strip()] = value.strip()
    except Exception as e:
        print(f"[!] Warning: Could not read .env file: {e}")

    return env_vars


def check_required_vars(env_vars):
    """Check if required environment variables are set"""
    required = ["NIM_API_KEY"]
    missing = []

    for var in required:
        if (
            var not in env_vars
            or not env_vars[var]
            or env_vars[var] in ["your-nim-api-key-here", ""]
        ):
            missing.append(var)

    if missing:
        return False, "[X] Missing required variables: " + ", ".join(missing)
    return True, "[OK] All required variables are set"


def check_nim_api_key(env_vars):
    """Check if NIM API key is valid format"""
    api_key = env_vars.get("NIM_API_KEY", "")

    if not api_key:
        return False, "[X] NIM_API_KEY is not set"

    if api_key in ["your-nim-api-key-here", "", "your-actual-api-key-here"]:
        return (
            False,
            "[X] NIM_API_KEY is using placeholder value. Replace with your actual API key.",
        )

    if len(api_key) < 10:
        return (
            False,
            "[!] Warning: NIM_API_KEY seems too short (expected at least 10 characters)",
        )

    masked_key = (
        api_key[:4]
        + "*" * (min(len(api_key), 20) - 4)
        + ("..." if len(api_key) > 20 else "")
    )
    return True, f"[OK] NIM_API_KEY is set (key: {masked_key})"


def check_optional_vars(env_vars):
    """Check optional variables and show their values"""
    optional = [
        (
            "NIM_API_URL",
            "https://ai.api.nvidia.com/v1/genai/stabilityai/stable-diffusion-3-medium",
        ),
        ("DEFAULT_STRENGTH", "0.75"),
        ("DEFAULT_GUIDANCE_SCALE", "7.5"),
        ("DEFAULT_STEPS", "50"),
        ("TIMEOUT", "60"),
    ]

    messages = []
    for var, default in optional:
        value = env_vars.get(var, default)
        messages.append(f"  . {var}: {value}")

    return True, "\n".join(messages)


def check_directories(env_vars):
    """Check if required directories exist or can be created"""
    dirs = [
        env_vars.get("UPLOAD_DIR", "./uploads"),
        env_vars.get("OUTPUT_DIR", "./outputs"),
    ]

    for dir_path in dirs:
        path = Path(__file__).parent / dir_path
        if not path.exists():
            try:
                path.mkdir(parents=True, exist_ok=True)
                return True, f"[OK] Created directory: {dir_path}"
            except Exception as e:
                return False, f"[X] Failed to create directory {dir_path}: {e}"

    return True, "[OK] All required directories exist"


def main():
    """Run all checks"""
    print("=" * 60)
    print("Visual Storyboard - Configuration Checker")
    print("=" * 60)
    print()

    # Check .env file
    ok, message = check_env_file()
    print(message)
    if not ok:
        print()
        print("Please run the following commands:")
        print("  cd backend")
        print("  cp .env.example .env")
        print("  # Then edit .env and add your NIM_API_KEY")
        print()
        print("Full setup guide: docs/SETUP_GUIDE.md")
        return 1
    print()

    # Load env vars
    env_vars = load_env_vars()

    # Check required vars
    ok, message = check_required_vars(env_vars)
    print(message)
    if not ok:
        print()
        print("Required variables are missing. Check your .env file.")
        print("Full setup guide: docs/SETUP_GUIDE.md")
        return 1
    print()

    # Check NIM API key
    ok, message = check_nim_api_key(env_vars)
    print(message)
    if not ok:
        print()
        print("To get your NVIDIA NIM API key:")
        print("  1. Visit https://build.nvidia.com/")
        print("  2. Sign up or log in")
        print("  3. Navigate to API Keys section")
        print("  4. Generate a new key")
        print("  5. Add it to backend/.env as: NIM_API_KEY=your-key-here")
        print()
        print("Full setup guide: docs/SETUP_GUIDE.md")
        return 1
    print()

    # Check directories
    ok, message = check_directories(env_vars)
    print(message)
    print()

    # Show optional vars
    print("Optional configuration:")
    ok, message = check_optional_vars(env_vars)
    print(message)
    print()

    # Summary
    print("=" * 60)
    print("[OK] Configuration looks good!")
    print("=" * 60)
    print()
    print("You can now start the server:")
    print("  cd backend")
    print("  uv run uvicorn app.main:app --host 0.0.0.0 --port 8000")
    print()
    print("Server will be available at: http://localhost:8000")
    print("API docs at: http://localhost:8000/docs")
    print()
    print("For more information: docs/SETUP_GUIDE.md")

    return 0


if __name__ == "__main__":
    sys.exit(main())
