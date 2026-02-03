#!/bin/bash
# Visual Storyboard - Frontend Startup Script
# This script starts the React frontend development server

set -e

# Colors
GREEN='\033[0;32m'
BLUE='\033[0;34m'
RED='\033[0;31m'
NC='\033[0m'

# Get script directory
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
FRONTEND_DIR="$SCRIPT_DIR/frontend"

echo -e "${BLUE}================================================${NC}"
echo -e "${BLUE}Visual Storyboard - Frontend Startup${NC}"
echo -e "${BLUE}================================================${NC}"
echo ""

# Check if pnpm is installed
if ! command -v pnpm &> /dev/null; then
    echo -e "${RED}[ERROR] pnpm is not installed${NC}"
    echo "Please install pnpm: npm install -g pnpm"
    exit 1
fi

# Navigate to frontend directory
cd "$FRONTEND_DIR"

# Check if node_modules exists
if [ ! -d "node_modules" ]; then
    echo -e "${BLUE}Installing dependencies...${NC}"
    pnpm install
fi

# Start frontend server
echo -e "${BLUE}Starting frontend development server...${NC}"
pnpm run dev &
FRONTEND_PID=$!

# Wait for user to stop
wait $FRONTEND_PID
