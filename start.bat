@echo off
REM Visual Storyboard - Frontend Startup Script
REM This script starts the React frontend development server

setlocal enabledelayedexpansion

echo ============================================================
echo Visual Storyboard - Frontend Startup
echo ============================================================
echo.

REM Check if pnpm is installed
where pnpm >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] pnpm is not installed
    echo Please install pnpm: npm install -g pnpm
    exit /b 1
)

REM Navigate to frontend directory
cd /d "%~dp0frontend"

REM Check if node_modules exists
if not exist "node_modules" (
    echo Installing dependencies...
    call pnpm install
)

REM Start frontend server
echo.
echo Starting frontend development server...
echo.
echo Frontend will be available at: http://localhost:5173
echo.
start "Visual Storyboard Frontend" pnpm run dev

echo.
echo Frontend server started successfully!
echo.
pause
