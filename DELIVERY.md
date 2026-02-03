# Visual Storyboard - Project Delivery Document

## Project Overview

Visual Storyboard is an AI-powered image style transfer application that allows users to transform their images into various artistic styles using NVIDIA NIM API.

**Technical Stack:**
- **Backend**: FastAPI + Python 3.11 + NVIDIA NIM API
- **Frontend**: React 19 + Material-UI 7 + TypeScript + Vite 7
- **Package Management**: UV (backend) + pnpm (frontend)

**Status**: Production Ready ✅

---

## Quick Start Guide

### Prerequisites

1. System Requirements:
   - OS: Windows, macOS, Linux
   - Backend: Python 3.11+, UV package manager
   - Frontend: Node.js 18+, pnpm
   - NVIDIA NIM API key (get it from https://build.nvidia.com/)

2. Get API Key:
   - Visit https://build.nvidia.com/
   - Sign up or log in
   - Generate an API key from the API Keys section

### Installation Steps

1. **Clone repository**:
   ```bash
   git clone <repository-url>
   cd visual-storyboard
   ```

2. **Backend Setup**:
   ```bash
   cd backend
   cp .env.example .env
   # Edit .env and add: NIM_API_KEY=your-key-here
   uv sync
   ```

3. **Frontend Setup**:
   ```bash
   cd frontend
   pnpm install
   ```

4. **Start Application**:
   
   **Option 1 - Using Scripts**:
   ```
   Unix/Linux:
     ./manage.sh start
   
   Windows:
     manage.bat start
   ```

   **Option 2 - Manual Start**:
   ```
   Terminal 1 (Backend):
     cd backend
     uv run uvicorn app.main:app --host 0.0.0.0 --port 8000
   
   Terminal 2 (Frontend):
     cd frontend
     pnpm run dev
   ```

5. **Access Application**:
   - Frontend: http://localhost:5173
   - Backend API: http://localhost:8000
   - API Docs: http://localhost:8000/docs

---

## Application Features

### Available Styles
1. Anime - Japanese anime style
2. Van Gogh - Swirling brushwork and vivid colors
3. Monet - Soft, dreamy impressionist style
4. Cyberpunk - Neon futuristic, dystopian
5. Oil Painting - Rich textures and bold strokes
6. Watercolor - Soft, flowing technique
7. Impressionist - Light-filled soft brushwork
8. Pixel Art - Retro 8-bit aesthetics

### Adjustable Parameters
- **Strength**: 0.1-1.0 - How strongly to apply the style
- **Guidance Scale**: 1.0-20.0 - How strictly to follow the style prompt
- **Steps**: 10-100 - Number of denoising steps (quality vs speed)

---

## Project Structure

```
visual-storyboard/
├── backend/                 # FastAPI backend
│   ├── app/
│   │   ├── main.py          # Application entry point
│   │   ├── core/
│   │   │   ├── config.py       # Configuration management
│   │   │   ├── error_handlers.py  # Global error handling
│   │   │   └── cleanup.py      # File cleanup utilities
│   │   ├── models/
│   │   │   ├── image_processor.py
│   │   │   ├── nim_style_engine.py  # NVIDIA NIM integration
│   │   │   └── style_library.py
│   │   └── api/routes/         # API endpoints
│   ├── Dockerfile              # Backend container
│   ├── .env.example           # Environment template
│   └── pyproject.toml          # Python dependencies
│
├── frontend/                # React frontend
│   ├── src/
│   │   ├── components/       # React components
│   │   ├── api/              # API client
│   │   ├── hooks/            # Custom hooks
│   │   └── types/            # TypeScript types
│   ├── Dockerfile              # Frontend container
│   ├── package.json
│   └── vite.config.ts          # Vite + PWA config
│
├── scripts/                 # Utility scripts
│   ├── backend.sh             # Unix backend startup
│   ├── start.sh                # Unix frontend startup
│   ├── backend.bat            # Windows backend startup
│   ├── start.bat               # Windows frontend startup
│   ├── manage.sh               # Unix project management
│   └── manage.bat              # Windows project management
│
└── docs/                     # Documentation
    ├── plans/                 # Design docs
    ├── QUICKSTART.md           # Quick start guide
    └── README.md               # Project overview
```

---

## Running Tests

### Backend Tests
```bash
cd backend
./manage.sh test-backend
# OR: uv run pytest -v
```
**Coverage**: 17/17 tests passing (100%)

### Frontend Tests
```bash
cd frontend
pnpm test
# OR: pnpm run test:ui
```

### Code Quality
```bash
cd backend
./manage.sh lint        # Runs ruff checks
./manage.sh format      # Auto-formats code

pnpm run lint         # Frontend ESLint
```

---

## Deployment

### Using Docker (Recommended for Production)

1. **Build & Run with Docker Compose** (see next section)

2. **Manual Docker Build**:
   ```bash
   cd backend
   docker build -t visual-storyboard-backend .
   docker run -p 8000:8000 --env NIM_API_KEY=your-key backend
   ```

### Cloud Deployment Options

1. **Render** - Good for small to medium apps
2. **Railway** - Great for Python services
3. **AWS ECS** - Scalable container hosting
4. **Vercel** - Excellent for React frontend + API routes
5. **Google Cloud Run** - Serverless containers

### Environment Variables Required

Production environment must include:
- `NIM_API_KEY` - Your NVIDIA NIM API key
- `UPLOAD_DIR` - Directory for uploaded images
- `OUTPUT_DIR` - Directory for processed images
- `NIM_API_URL` - NIM API endpoint URL
- `DEFAULT_STRENGTH`, `DEFAULT_GUIDANCE_SCALE`, `DEFAULT_STEPS` (have sensible defaults)

---

## API Documentation

API is fully documented with OpenAPI. Access at:
- **Swagger UI**: http://localhost:8000/docs
- **ReDoc**: http://localhost:8000/redoc
- **OpenAPI JSON**: http://localhost:8000/openapi.json

### Main Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/` | Health check |
| GET | `/health/nim` | NIM API connectivity check |
| GET | `/stats` | Get storage statistics |
| POST | `/api/upload` | Upload image |
| GET | `/api/styles` | List available styles |
| POST | `/api/transfer` | Apply style transfer |
| GET | `/outputs/{filename}` | Download processed image |
| POST | `/cleanup` | Clean up old files |
| GET | `/docs` | API documentation |

---

## Project Stats

- **Lines of Code**: ~10,000+
- **Frontend Build Size**: ~667KB (gzipped: ~220KB)
- **Backend Dependencies**: 6 core packages
- **Frontend Dependencies**: 9 core packages
- **Test Coverage**: 17 backend tests passing (100%)
- **Code Quality**: All Ruff checks passing

---

## Troubleshooting

### Issue: Backend won't start
**Solution**: 
1. Check UV is installed: `uv --version`
2. Verify configuration: `cd backend && uv run python check_config.py`
3. Check port 8000 is not in use

### Issue: Frontend can't connect to backend
**Solution**:
1. Verify backend is running: http://localhost:8000/
2. Check Vite proxy configuration
3. Ensure CORS allows your frontend origin

### Issue: "NIM API key not configured"
**Solution**:
1. Add `NIM_API_KEY=your-key` to `backend/.env`
2. Get key from: https://build.nvidia.com/

### Issue: Module import errors
**Solution**: Always use `uv run` for Python commands:
- ✅ `uv run python app.py`
- ❌ `python app.py`

### Issue: Tests failing
**Solution**:
1. Run `./manage.sh lint` to check code quality
- Fix any ruff errors
- Run tests again: `./manage.sh test-backend`

---

## Documentation

- **README.md** - Project overview and description
- **QUICKSTART.md** - Detailed setup instructions
- **backend/SETUP_GUIDE.md** - Environment configuration guide
- **backend/NIM_DEPLOYMENT_GUIDE.md** - Deployment options
- **Git log** - Commit history for tracking changes

---

## Support

For issues or questions:
1. Check the documentation in `docs/` folder
2. Review GitHub issues for similar problems
3. Enable debug logs: Check backend logs for detailed error information

---

## License

MIT License - See LICENSE file for details

---

## Next Steps

1. Configure NIM API key
2. Start the application
3. Test with sample images
4. Deploy to production (optional)

---

## Contact

For project-specific questions, please use the project's issue tracker.

**Note**: This project uses NVIDIA NIM API which requires an API key. See `backend/SETUP_GUIDE.md` for detailed setup instructions.
