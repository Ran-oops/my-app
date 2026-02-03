@echo off
REM Visual Storyboard - Backend Startup Script
REM This script starts the FastAPI backend server

setlocal enabledelayedexpansion

echo ============================================================
echo Visual Storyboard - Backend Startup
echo ============================================================
echo.

REM Check if UV is installed
where uv >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] UV is not installed
    echo Please install UV: pip install uv
    exit /b 1
)

REM Navigate to backend directory
cd /d "%~dp0backend"

REM Check if .env exists
if not exist ".env" (
    echo [WARNING] .env file not found
    echo Copying .env.example to .env...
    copy .env.example .env >nul
    echo [OK] .env file created
    echo Please edit .env and add your NIM_API_KEY
)

REM Validate configuration
echo.
echo [1/3] Validating configuration...
uv run python check_config.py
if %errorlevel% neq 0 (
    echo [ERROR] Configuration validation failed
    exit /b 1
)
echo [OK] Configuration validation passed

REM Start server
echo.
echo [2/3] Starting backend server...
set HOST=%HOST%
if "%HOST%"=="" set HOST=0.0.0.0
set PORT=%PORT%
if "%PORT%"=="" set PORT=8000

start "Visual Storyboard Backend" uv run uvicorn app.main:app --host !HOST! --port !PORT! --reload

REM Wait for server to start
echo.
echo [3/3] Waiting for server to start...
timeout /t 3 /nobreak >nul

echo.
echo ============================================================
echo Backend Server is Running
echo ============================================================
echo.
echo API Endpoint:     http://localhost:!PORT!
echo API Documentation: http://localhost:!PORT!/docs
echo ReDoc:           http://localhost:!PORT!/redoc
echo.
echo Press any key to view server status
pause >nul
