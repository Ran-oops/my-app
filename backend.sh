#!/bin/bash
# Visual Storyboard - Backend Startup Script
# This script starts the FastAPI backend server

set -e  # Exit on error

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Get script directory
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
BACKEND_DIR="$SCRIPT_DIR/backend"

echo -e "${BLUE}================================================${NC}"
echo -e "${BLUE}Visual Storyboard - Backend Startup${NC}"
echo -e "${BLUE}================================================${NC}"
echo ""

# Check if UV is installed
if ! command -v uv &> /dev/null; then
    echo -e "${RED}[ERROR] UV is not installed${NC}"
    echo "Please install UV: pip install uv"
    exit 1
fi

# Navigate to backend directory
cd "$BACKEND_DIR"

# Check if .env exists
if [ ! -f ".env" ]; then
    echo -e "${YELLOW}[WARNING] .env file not found${NC}"
    echo "Copying .env.example to .env..."
    cp .env.example .env
    echo -e "${GREEN}[OK] .env file created${NC}"
    echo -e "${YELLOW}Please edit .env and add your NIM_API_KEY${NC}"
fi

# Validate configuration
echo ""
echo -e "${BLUE}[1/3] Validating configuration...${NC}"
if uv run python check_config.py; then
    echo -e "${GREEN}[OK] Configuration validation passed${NC}"
else
    echo -e "${RED}[ERROR] Configuration validation failed${NC}"
    exit 1
fi

# Start server
echo ""
echo -e "${BLUE}[2/3] Starting backend server...${NC}"
HOST="${HOST:-0.0.0.0}"
PORT="${PORT:-8000}"
uv run uvicorn app.main:app --host "$HOST" --port "$PORT" --reload &
SERVER_PID=$!

# Wait for server to start
echo -e "${BLUE}[3/3] Waiting for server to start...${NC}"
MAX_WAIT=10
WAIT_COUNT=0
while [ $WAIT_COUNT -lt $MAX_WAIT ]; do
    if curl -s "http://localhost:$PORT/" > /dev/null 2>&1; then
        echo -e "${GREEN}[OK] Server is ready!${NC}"
        break
    fi
    sleep 1
    WAIT_COUNT=$((WAIT_COUNT + 1))
    echo -n "."
done

echo ""
echo -e "${GREEN}================================================${NC}"
echo -e "${GREEN}Backend Server is Running${NC}"
echo -e "${GREEN}================================================${NC}"
echo ""
echo "API Endpoint:     http://localhost:$PORT"
echo "API Documentation: http://localhost:$PORT/docs"
echo "ReDoc:           http://localhost:$PORT/redoc"
echo ""
echo "Press Ctrl+C to stop the server"
echo ""

# Wait for server process
wait $SERVER_PID
