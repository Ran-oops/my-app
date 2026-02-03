# Visual Storyboard - Image Style Transfer Tool

A web-based image style transfer tool using Stable Diffusion for artistic style migration.

## Project Structure

```
my-app/
├── backend/          # FastAPI backend with style transfer engine
├── frontend/         # React frontend UI
└── docs/             # Documentation and design docs
```

## Tech Stack

### Backend
- **FastAPI** - Modern async web framework
- **Stable Diffusion** - Diffusion models via diffusers
- **PyTorch** - Deep learning framework
- **PIL** - Image processing

### Frontend
- **React + TypeScript** - Type-safe UI
- **Material-UI** - Component library
- **React Query** - API state management
- **Vite** - Fast build tool

## Getting Started

### Backend Setup
```bash
cd backend
python -m venv .venv
source .venv/bin/activate  # On Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env

# Run
uvicorn app.main:app --reload
```

### Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

### Docker (GPU Support)
```bash
# Backend
cd backend
docker build -t style-transfer-backend .
docker run --gpus all -p 8000:8000 style-transfer-backend

# Frontend
cd frontend  
docker build -t style-transfer-frontend .
docker run -p 5173:80 style-transfer-frontend
```

## GPU Requirements
- NVIDIA GPU with CUDA support
- Recommended: 8GB+ VRAM for 512x512 images
- Cloud options: AWS g4dn, A100, or similar

## Documentation
See [docs/plans/2026-02-03-visual-storyboard-design.md](docs/plans/2026-02-03-visual-storyboard-design.md) for detailed design.

## License
MIT
