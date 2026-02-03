#!/bin/bash
# Visual Storyboard - Project Management Script
# Unified command interface for common tasks

set -e

# Colors
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

# Get script directory
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

print_help() {
    echo -e "${GREEN}Visual Storyboard - Project Management${NC}"
    echo ""
    echo "Usage: ./manage.sh <command>"
    echo ""
    echo "Commands:"
    echo "  setup        - Install all dependencies"
    echo "  start        - Start backend and frontend servers"
    echo "  backend      - Start backend server only"
    echo "  frontend     - Start frontend server only"
    echo "  stop         - Stop all running servers"
    echo "  test         - Run all tests"
    echo "  test-backend - Run backend tests"
    echo "  lint         - Run code quality checks (ruff)"
    echo "  format       - Format all code (ruff format)"
    echo "  build        - Build frontend for production"
    echo "  clean        - Clean build artifacts and caches"
    echo "  check        - Verify environment configuration"
    echo "  help         - Show this help message"
    echo ""
}

setup() {
    echo -e "${BLUE}[1/2] Setting up backend...${NC}"
    cd backend
    uv python install 3.11.14
    uv sync --group dev
    cd ..

    echo -e "${BLUE}[2/2] Setting up frontend...${NC}"
    cd frontend
    pnpm install
    cd ..

    echo -e "${GREEN}[OK] Setup complete!${NC}"
}

start() {
    echo -e "${BLUE}Starting backend and frontend...${NC}"
    ./backend.sh &
    BACKEND_PID=$!
    ./start.sh &
    FRONTEND_PID=$!

    echo -e "${GREEN}Servers started!${NC}"
    echo "Backend PID: $BACKEND_PID"
    echo "Frontend PID: $FRONTEND_PID"
    echo ""
    echo "Press Ctrl+C to stop all servers"

    trap "kill $BACKEND_PID $FRONTEND_PID 2>/dev/null; exit" INT TERM

    wait
}

backend() {
    ./backend.sh
}

frontend() {
    ./start.sh
}

stop() {
    echo -e "${BLUE}Stopping servers...${NC}"
    pkill -f "uvicorn app.main:app" 2>/dev/null || true
    pkill -f "vite" 2>/dev/null || true
    echo -e "${GREEN}[OK] Servers stopped${NC}"
}

test() {
    echo -e "${BLUE}Running all tests...${NC}"
    
    echo -e "${YELLOW}Backend tests:${NC}"
    cd backend
    uv run pytest -v
    cd ..

    echo -e "${YELLOW}Frontend tests:${NC}"
    cd frontend
    pnpm test
    cd ..

    echo -e "${GREEN}[OK] All tests passed!${NC}"
}

test_backend() {
    echo -e "${BLUE}Running backend tests...${NC}"
    cd backend
    uv run pytest -v
    cd ..
}

lint() {
    echo -e "${BLUE}Running code quality checks...${NC}"
    cd backend
    uv run ruff check .
    cd ..
}

format() {
    echo -e "${BLUE}Formatting code...${NC}"
    cd backend
    uv run ruff format .
    cd ..
    echo -e "${GREEN}[OK] Code formatted!${NC}"
}

build() {
    echo -e "${BLUE}Building frontend...${NC}"
    cd frontend
    pnpm run build
    cd ..
    echo -e "${GREEN}[OK] Build complete!${NC}"
}

clean() {
    echo -e "${BLUE}Cleaning build artifacts...${NC}"
    rm -rf frontend/dist
    rm -rf frontend/node_modules/.vite
    find . -type d -name "__pycache__" -exec rm -rf {} + 2>/dev/null || true
    find . -type d -name ".pytest_cache" -exec rm -rf {} + 2>/dev/null || true
    rm -rf htmlcov .coverage
    echo -e "${GREEN}[OK] Clean complete!${NC}"
}

check() {
    echo -e "${BLUE}Verifying configuration...${NC}"
    cd backend
    uv run python check_config.py
    cd ..
}

# Main command router
case "${1:-help}" in
    setup)
        setup ;;
    start)
        start ;;
    backend)
        backend ;;
    frontend)
        frontend ;;
    stop)
        stop ;;
    test)
        test ;;
    test-backend)
        test_backend ;;
    lint)
        lint ;;
    format)
        format ;;
    build)
        build ;;
    clean)
        clean ;;
    check)
        check ;;
    help|--help|-h)
        print_help ;;
    *)
        echo -e "${RED}[ERROR] Unknown command: $1${NC}"
        echo ""
        print_help
        exit 1
        ;;
esac
