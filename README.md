# Visual Storyboard - AI-Powered Image Style Transfer

A modern web-based image style transfer application using NVIDIA NIM API for artistic style migration. Upload any image and transform it into 8 different artistic styles with real-time preview.

## Features

- 🎨 **8 Artistic Styles**: Anime, Van Gogh, Monet, Cyberpunk, Oil Painting, Pixel Art, Impressionist, Watercolor
- ⚡ **Real-time Preview**: Compare original and styled images side-by-side with interactive slider
- 🚀 **Powered by NVIDIA NIM**: Cloud-based AI models, no GPU required
- 💻 **Modern Tech Stack**: React 19, Material-UI 7, Framer Motion, FastAPI
- 📱 **PWA Ready**: Works offline and installable as desktop/mobile app
- 🎯 **Intuitive UI**: Drag-and-drop upload, live parameter tuning, easy download

## Tech Stack

### Backend
- **FastAPI** - Modern async web framework
- **NVIDIA NIM API** - Cloud-based stable diffusion models (SD3, SDXL)
- **UV** - Fast Python package manager
- **httpx** - Async HTTP client

### Frontend
- **React 19** - Latest React with new features
- **Material-UI 7** - Modern component library
- **TypeScript 5.9** - Type-safe development
- **Vite 7** - Lightning-fast build tool
- **pnpm** - Efficient package management
- **Framer Motion** - Smooth animations
- **react-intersection-observer** - Lazy loading
- **React Query 5** - Server state management
- **PWA** - Offline support with service workers

## Quick Start

### Prerequisites

- [UV](https://github.com/astral-sh/uv) - Python package manager
- [pnpm](https://pnpm.io/) - Node.js package manager
- NVIDIA NIM API key ([Get it free](https://build.nvidia.com/))

### Backend Setup

```bash
cd backend

# Install Python 3.11 and dependencies via UV
uv python install 3.11.14
uv sync

# Configure environment
cp .env.example .env
# Edit .env and add: NIM_API_KEY=your-key-here

# Verify configuration
uv run python check_config.py

# Start server (IMPORTANT: always use uv run)
uv run uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

API runs at: http://localhost:8000  
API Docs: http://localhost:8000/docs

### Frontend Setup

```bash
cd frontend

# Install dependencies with pnpm
pnpm install

# Start development server
pnpm run dev
```

Frontend runs at: http://localhost:5173

## IMPORTANT: Always Use `uv run`

Since this project uses UV for package management, **always prefix Python commands with `uv run`**:

```bash
# Correct
uv run python check_config.py
uv run uvicorn app.main:app --host 0.0.0.0 --port 8000

# Wrong - will use system Python, might miss dependencies
python check_config.py
uvicorn app.main:app --host 0.0.0.0 --port 8000
```

## Complete Setup Guide

For detailed instructions, see:

- **[QUICKSTART.md](QUICKSTART.md)** - Quick start guide
- **[backend/SETUP_GUIDE.md](backend/SETUP_GUIDE.md)** - Detailed environment setup

## Usage

1. **Upload Image**: Drag & drop or click to browse
2. **Select Style**: Choose from 8 artistic styles
3. **Adjust Parameters**: Fine-tune strength, guidance scale, steps
4. **Apply Style**: Click "Apply Style" and wait for AI processing
5. **Compare & Download**: Use slider to compare, download result

## Project Structure

```
my-app/
├── backend/
│   ├── app/
│   │   ├── main.py              # FastAPI application
│   │   ├── api/routes/          # API endpoints
│   │   ├── core/                # Configuration & cleanup
│   │   └── models/              # Business logic
│   ├── .env.example             # Environment template
│   ├── check_config.py          # Configuration verifier
│   ├── SETUP_GUIDE.md           # Setup documentation
│   └── NIM_DEPLOYMENT_GUIDE.md  # Deployment guide
├── frontend/
│   ├── src/
│   │   ├── components/          # React components
│   │   ├── api/                 # API client
│   │   ├── hooks/               # Custom hooks
│   │   ├── types/               # TypeScript types
│   │   └── theme.ts             # MUI theme
│   ├── pnpm-lock.yaml           # Dependencies lock
│   └── package.json             # Dependencies config
├── docs/
│   └── plans/                   # Design documents
└── README.md
```

## API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/` | GET | Health check |
| `/health/nim` | GET | NIM API status |
| `/api/upload` | POST | Upload image |
| `/api/styles` | GET | List available styles |
| `/api/transfer` | POST | Apply style transfer |
| `/outputs/{filename}` | GET | Get processed image |
| `/docs` | GET | API documentation |

## Configuration

### Environment Variables (backend/.env)

```env
# NVIDIA NIM (Required)
NIM_API_KEY=your-actual-api-key-here
NIM_API_URL=https://ai.api.nvidia.com/v1/genai/stabilityai/stable-diffusion-3-medium

# Model parameters
DEFAULT_STRENGTH=0.75
DEFAULT_GUIDANCE_SCALE=7.5
DEFAULT_STEPS=50

# Processing
TIMEOUT=60
MAX_UPLOAD_SIZE=10485760
ALLOWED_EXTENSIONS=jpg,jpeg,png,webp
```

## Available Styles

| Style | Description |
|-------|-------------|
| Anime | Japanese anime aesthetic |
| Van Gogh | Swirling brushwork and vivid colors |
| Monet | Soft, dreamy impressionist style |
| Cyberpunk | Futuristic neon and dystopian |
| Oil Painting | Rich textures and bold strokes |
| Watercolor | Soft, flowing technique |
| Impressionist | Light-filled soft brushwork |
| Pixel Art | Retro 8-bit aesthetics |

## Deployment

### Backend Deployment

See [backend/NIM_DEPLOYMENT_GUIDE.md](backend/NIM_DEPLOYMENT_GUIDE.md) for:

- Cloud deployment options
- Docker setup
- Environment configuration
- Scaling considerations

### Frontend Deployment

```bash
cd frontend
pnpm run build

# Output: dist/ folder
# Deploy to any static hosting (Vercel, Netlify, etc.)
```

## Troubleshooting

### "Module not found" errors
**Cause**: Not using `uv run`  
**Solution**: Always use `uv run` for Python commands

### "NIM API key not configured"
**Cause**: Missing or invalid API key  
**Solution**: Add `NIM_API_KEY` to `backend/.env` from https://build.nvidia.com/

### Frontend cannot connect to backend
**Cause**: Backend not running or CORS issues  
**Solution**: Ensure backend is running on `localhost:8000`

## Development

### Running Tests

```bash
# Backend
cd backend
uv run pytest

# Frontend
cd frontend
pnpm run lint
```

### Building for Production

```bash
# Backend
cd backend
uv run uvicorn app.main:app --host 0.0.0.0 --port 8000

# Frontend
cd frontend
pnpm run build
pnpm run preview
```

## Contributing

Contributions welcome! Please read the code and follow existing patterns.

## License

MIT

## Acknowledgments

- NVIDIA NIM for providing the AI inference service
- Stable Diffusion models for style transfer capabilities
- Material-UI for the beautiful component library
- Framer Motion for smooth animations

## Support

- **Issues**: Use the project's issue tracker
- **Documentation**: See docs/ folder for detailed guides
- **NVIDIA NIM Docs**: https://build.nvidia.com/docs
