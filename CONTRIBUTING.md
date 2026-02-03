# Contributing to Visual Storyboard

Thank you for your interest in contributing to Visual Storyboard! This document provides guidelines and instructions for contributing to this AI-powered image style transfer project.

## Development Workflow

### Prerequisites

- Python 3.11+
- Node.js 18+
- UV (Python package manager)
- pnpm (Node.js package manager)
- NVIDIA NIM API key ([Get it free](https://build.nvidia.com/))

### Setting Up the Development Environment

1. **Clone the repository**:
   ```bash
   git clone <repository-url>
   cd visual-storyboard
   ```

2. **Backend setup**:
   ```bash
   cd backend
   uv sync
   cp .env.example .env
   # Edit .env and add your NIM_API_KEY
   uv run python check_config.py
   ```

3. **Frontend setup**:
   ```bash
   cd frontend
   pnpm install
   ```

4. **Start development servers**:
   ```bash
   # Terminal 1 - Backend
   cd backend
   uv run uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload

   # Terminal 2 - Frontend
   cd frontend
   pnpm run dev
   ```

### Running Tests

**Backend tests**:
```bash
cd backend
uv run pytest -v
```

**Frontend tests**:
```bash
cd frontend
pnpm test
```

### Code Quality

**Backend**:
```bash
cd backend
uv run ruff check .
uv run ruff format .
```

**Frontend**:
```bash
cd frontend
pnpm run lint
```

## Code Style

### Backend (Python)

- Use type hints for all function signatures
- Follow PEP 8 style guide (100 character line length)
- Use descriptive variable and function names
- Add docstrings for all public functions and classes
- Use `uv run` for all Python commands

### Frontend (TypeScript/React)

- Use TypeScript with strict type checking
- Follow functional programming patterns with React hooks
- Use Material-UI components consistently
- Add prop types via TypeScript interfaces
- Lazy load heavy components using React.lazy()

## Project Structure

```
visual-storyboard/
├── backend/
│   ├── app/
│   │   ├── main.py              # FastAPI application entry point
│   │   ├── api/routes/          # API endpoints
│   │   ├── core/                # Configuration, error handling, metrics
│   │   └── models/              # Business logic
│   ├── tests/                   # Backend tests
│   ├── pyproject.toml           # Python dependencies
│   └── Dockerfile               # Backend container
├── frontend/
│   ├── src/
│   │   ├── components/          # React components
│   │   ├── api/                 # API client
│   │   ├── hooks/               # Custom React hooks
│   │   └── types/               # TypeScript types
│   ├── vite.config.ts           # Vite configuration
│   ├── package.json             # Frontend dependencies
│   └── Dockerfile               # Frontend container
└── docker-compose.yml           # Docker orchestration
```

## Pull Request Process

1. Create a new branch for your feature/fix:
   ```bash
   git checkout -b feature/your-feature-name
   ```

2. Make your changes and test thoroughly:
   - Write tests for new functionality
   - Ensure all existing tests pass
   - Run linters and formatters

3. Commit with clear, descriptive messages:
   ```bash
   git commit -m "feat: add your feature description"
   ```

4. Push and create PR:
   ```bash
   git push origin feature/your-feature-name
   ```

5. Submit a pull request with:
   - Clear title and description
   - Link to related issue (if any)
   - Screenshots (for UI changes)
   - Testing instructions

### Commit Message Convention

Follow [Conventional Commits](https://www.conventionalcommits.org/):

- `feat:` - New feature
- `fix:` - Bug fix
- `docs:` - Documentation changes
- `style:` - Code style changes (formatting, etc.)
- `refactor:` - Code refactoring without behavior change
- `perf:` - Performance improvements
- `test:` - Adding or updating tests
- `chore:` - Maintenance tasks
- `ci:` - CI/CD changes

Examples:
```
feat: add support for GIF image format
fix: resolve CORS issue with production deployment
docs: update README with installation instructions
```

## Development Guidelines

### Backend Development

**Adding a new endpoint**:
1. Create model types in `app/models/` if needed
2. Add endpoint in `app/api/routes/`
3. Include request/response models
4. Add comprehensive API documentation
5. Write tests

**Configuration changes**:
1. Update `app/core/config.py`
2. Add validators with helpful error messages
3. Update `.env.example`
4. Document in README

### Frontend Development

**Adding a new component**:
1. Create component in `src/components/`
2. Use TypeScript for type safety
3. Add Material-UI components
4. Test with RTL if needed

**API integration**:
1. Add API client functions in `src/api/client.ts`
2. Create custom hooks in `src/hooks/`
3. Handle errors gracefully
4. Add loading states

## Testing

### Backend Tests

- Test folder: `backend/tests/`
- Framework: pytest
- Run: `uv run pytest -v`
- Coverage: `uv run pytest --cov=app`

**Writing tests**:
```python
def test_feature_name():
    """Test description."""
    # Arrange
    setup_data = ...

    # Act
    result = function_to_test(setup_data)

    # Assert
    assert result == expected
```

### Frontend Tests

- Test folder: `frontend/src/`
- Framework: Vitest + React Testing Library
- Run: `pnpm test`

## Deployment

### Production Build

**Frontend**:
```bash
cd frontend
pnpm run build
# Output: frontend/dist/
```

### Docker Deployment

```bash
docker-compose up -d
```

## Common Issues

### "Module not found" errors
**Cause**: Not using `uv run`
**Solution**: Always use `uv run` for Python commands

### Tests failing
**Solution**:
1. Run `uv run ruff check .` to check code quality
2. Fix any issues
3. Run tests again

### NIM API errors
**Cause**: Invalid or missing API key
**Solution**:
1. Verify `NIM_API_KEY` is in `backend/.env`
2. Get key from: https://build.nvidia.com/
3. Check API key hasn't expired

## Reporting Issues

When reporting bugs or requesting features, please:

1. Search existing issues first
2. Include:
   - Clear title
   - Detailed description
   - Steps to reproduce
   - Expected vs actual behavior
   - Environment details (OS, Python/Node versions)
   - Log output if applicable

## Code of Conduct

Be respectful and inclusive:
- Assume positive intent
- Be constructive in feedback
- Respect different opinions
- Help newcomers learn

## Questions?

- Check [README.md](README.md) for project overview
- Review [QUICKSTART.md](QUICKSTART.md) for setup instructions
- Open an issue for questions

Thank you for contributing! 🚀
