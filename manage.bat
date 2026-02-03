@echo off
REM Visual Storyboard - Project Management Script
REM Unified command interface for common tasks

setlocal enabledelayedexpansion

if "%1"=="" goto :help

if "%1"=="setup" goto :setup
if "%1"=="start" goto :start
if "%1"=="backend" goto :backend
if "%1"=="frontend" goto :frontend
if "%1"=="stop" goto :stop
if "%1"=="test" goto :test
if "%1"=="test-backend" goto :test-backend
if "%1"=="lint" goto :lint
if "%1"=="format" goto :format
if "%1"=="build" goto :build
if "%1"=="clean" goto :clean
if "%1"=="check" goto :check
if "%1"=="help" goto :help
if "%1"=="--help" goto :help
if "%1"=="-h" goto :help

echo [ERROR] Unknown command: %1
echo.
goto :help

:setup
echo [1/2] Setting up backend...
cd backend
uv python install 3.11.14
uv sync --group dev
cd ..

echo [2/2] Setting up frontend...
cd frontend
call pnpm install
cd ..

echo [OK] Setup complete!
goto :end

:start
echo Starting backend and frontend...
start "Backend" backend.bat
start "Frontend" start.bat
echo.
echo [OK] Servers started in new windows!
goto :end

:backend
call backend.bat
goto :end

:frontend
call start.bat
goto :end

:stop
echo Stopping servers...
taskkill /F /IM uvicorn.exe >nul 2>&1
taskkill /F /IM node.exe >nul 2>&1
echo [OK] Servers stopped
goto :end

:test
echo Running all tests...
echo.
echo Backend tests:
cd backend
call uv run pytest -v
cd ..

echo Frontend tests:
cd frontend
call pnpm test
cd ..

echo [OK] All tests completed!
goto :end

:test-backend
echo Running backend tests...
cd backend
call uv run pytest -v
cd ..
goto :end

:lint
echo Running code quality checks...
cd backend
call uv run ruff check .
cd ..
goto :end

:format
echo Formatting code...
cd backend
call uv run ruff format .
cd ..
echo [OK] Code formatted!
goto :end

:build
echo Building frontend...
cd frontend
call pnpm run build
cd ..
echo [OK] Build complete!
goto :end

:clean
echo Cleaning build artifacts...
rd /s /q frontend\dist 2>nul
rd /s /q frontend\node_modules\.vite 2>nul
for /d /r %%d in (__pycache__) do @rd /s /q "%%d" 2>nul
rd /s /q htmlcov 2>nul
del /q .coverage 2>nul
echo [OK] Clean complete!
goto :end

:check
echo Verifying configuration...
cd backend
call uv run python check_config.py
cd ..
goto :end

:help
echo Visual Storyboard - Project Management
echo.
echo Usage: manage.bat ^<command^>
echo.
echo Commands:
echo   setup         - Install all dependencies
echo   start         - Start backend and frontend servers
echo   backend       - Start backend server only
echo   frontend      - Start frontend server only
echo   stop          - Stop all running servers
echo   test          - Run all tests
echo   test-backend  - Run backend tests
echo   lint          - Run code quality checks (ruff)
echo   format        - Format all code (ruff format)
echo   build         - Build frontend for production
echo   clean         - Clean build artifacts and caches
echo   check         - Verify environment configuration
echo   help          - Show this help message
echo.
goto :end

:end
