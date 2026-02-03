# Quick Start Guide

Get Visual Storyboard up and running in minutes.

## Prerequisites

- Python 3.11+ (installed via UV)
- Node.js 18+ (for frontend)
- [pnpm](https://pnpm.io/) (for frontend package management)
- NVIDIA NIM API key (get it free from https://build.nvidia.com/)

## Backend Setup

### Step 1: Install Python via UV (if not done)

```bash
# Install UV
pip install uv

# Verify UV installation
uv --version
```

### Step 2: Install Python 3.11 and Dependencies

**IMPORTANT**: Always use `uv run` to run Python commands with the project's virtual environment.

```bash
cd backend

# Install Python 3.11 and all dependencies via UV
uv python install 3.11.14
uv sync
```

### Step 3: Configure Environment

```bash
# Copy example environment file
cp .env.example .env

# Edit .env and add your NVIDIA NIM API key
# Get your key from: https://build.nvidia.com/
```

Edit `backend/.env`:
```env
NIM_API_KEY=your-actual-api-key-here
```

### Step 4: Start Backend Server

```bash
cd backend

# Always use uv run to execute with the UV virtual environment
uv run uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

Server runs at: http://localhost:8000  
API documentation: http://localhost:8000/docs

### Verify Backend is Running

```bash
# Always use uv run for any Python commands
curl http://localhost:8000/health/nim
```

Expected response:
```json
{
  "status": "ok",
  "message": "NIM API is accessible"
}
```

## Frontend Setup

### Step 1: Install Dependencies

```bash
cd frontend

# Use pnpm (faster than npm)
pnpm install
```

### Step 2: Start Development Server

```bash
cd frontend
pnpm run dev
```

Frontend runs at: http://localhost:5173

## Full Development Workflow

### Start Both Services

Open two terminal windows:

**Terminal 1 - Backend**:
```bash
cd backend
uv run uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

**Terminal 2 - Frontend**:
```bash
cd frontend
pnpm run dev
```

### Access the Application

1. Open browser to: http://localhost:5173
2. Upload an image
3. Select a style (Anime, Van Gogh, Cyberpunk, etc.)
4. Adjust parameters (strength, guidance scale, steps)
5. Click "Apply Style"
6. Wait for processing (powered by NVIDIA NIM)
7. Download the styled result

## Running Python Commands

### IMPORTANT: Always Use `uv run`

Since this project uses UV for package management, **always prefix Python commands with `uv run`**:

```bash
# Correct
uv run python check_config.py
uv run uvicorn app.main:app --host 0.0.0.0 --port 8000

# Wrong - will use system Python, might miss dependencies
python check_config.py
uvicorn app.main:app --host 0.0.0.0 --port 8000
```

### Why `uv run` is Required

- UV creates an isolated virtual environment for this project
- Project dependencies are installed in UV's virtual environment
- `uv run` ensures you use the correct Python with all dependencies
- Using plain `python` might use system Python and miss dependencies

### Checking Configuration

```bash
cd backend
uv run python check_config.py
```

This will verify:
- `.env` file exists
- NIM_API_KEY is properly configured
- Required directories are created
- Optional settings are shown

## Production Build

### Backend Production

```bash
cd backend
uv run uvicorn app.main:app --host 0.0.0.0 --port 8000
```

### Frontend Production

```bash
cd frontend

# Build optimized production bundle
pnpm run build

# Preview production build
pnpm run preview
```

## Troubleshooting

### Issue: "Module not found" or "ImportError"

**Cause**: Running Python commands without `uv run`

**Solution**: Always use `uv run`:
```bash
# Wrong
python check_config.py

# Correct
uv run python check_config.py
```

### Issue: "Command not found: uvicorn"

**Cause**: Not using `uv run` or dependencies not installed

**Solution**:
```bash
cd backend
uv sync                    # Install dependencies
uv run uvicorn app.main:app --host 0.0.0.0 --port 8000
```

### Issue: "NIM API key not configured"

**Solution**:
1. Check `backend/.env` exists
2. Add your API key: `NIM_API_KEY=your-key-here`
3. Get key from: https://build.nvidia.com/

### Issue: Frontend cannot connect to backend

**Solution**:
1. Verify backend is running: http://localhost:8000/
2. Check frontend Vite proxy configuration in `vite.config.ts`
3. Backend should be proxying requests from frontend at `/api`

### Issue: UV virtual environment issues

**Solution**: Reset UV environment:
```bash
cd backend
rm -rf .venv
uv sync                    # Reinstall everything
uv run python check_config.py  # Verify
```

## Environment Variables

All environment variables are in `backend/.env`:

```env
# NVIDIA NIM (REQUIRED)
NIM_API_KEY=your-key-here
NIM_API_URL=https://ai.api.nvidia.com/v1/genai/stabilityai/stable-diffusion-3-medium

# Upload settings
MAX_UPLOAD_SIZE=10485760
ALLOWED_EXTENSIONS=jpg,jpeg,png,webp

# Style transfer defaults
DEFAULT_STRENGTH=0.75
DEFAULT_GUIDANCE_SCALE=7.5
DEFAULT_STEPS=50

# Processing
TIMEOUT=60
```

## Next Steps

- See [SETUP_GUIDE.md](SETUP_GUIDE.md) for detailed NIM API setup
- See [NIM_DEPLOYMENT_GUIDE.md](NIM_DEPLOYMENT_GUIDE.md) for deployment options
- Check API documentation at http://localhost:8000/docs once running

## Summary Commands

```bash
# Backend
cd backend
uv sync
uv run python check_config.py
uv run uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload

# Frontend
cd frontend
pnpm install
pnpm run dev
```

Access at: http://localhost:5173
