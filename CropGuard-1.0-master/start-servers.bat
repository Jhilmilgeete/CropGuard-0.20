@echo off
echo Starting CropGuardAI Servers...
echo.

REM Check if Python is available
python --version >nul 2>&1
if %errorlevel% neq 0 (
    echo Python is not installed or not in PATH
    echo Please install Python 3.8+ and try again
    pause
    exit /b 1
)

REM Check if Node.js is available
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo Node.js is not installed or not in PATH
    echo Please install Node.js and try again
    pause
    exit /b 1
)

echo Python and Node.js found!
echo.

REM Start Flask Auth Backend
echo Starting Flask Authentication Backend...
cd backend\flask_backend\auth-backend
start "Flask Auth Backend" cmd /c "python app.py"
cd ..\..\..

REM Wait a moment for Flask to start
timeout /t 3 /nobreak >nul

REM Start FastAPI Backend
echo Starting FastAPI Backend...
cd backend
start "FastAPI Backend" cmd /c "python -m uvicorn api:app --host 0.0.0.0 --port 8000 --reload"
cd ..

REM Wait a moment for FastAPI to start
timeout /t 5 /nobreak >nul

REM Start Next.js Frontend
echo Starting Next.js Frontend...
cd frontend
start "Next.js Frontend" cmd /c "npm run dev"
cd ..

echo.
echo ========================================
echo All servers are starting up!
echo ========================================
echo.
echo Flask Auth Backend: http://localhost:5000
echo FastAPI Backend:    http://localhost:8000
echo Next.js Frontend:   http://localhost:3000
echo.
echo Press any key to close this window...
echo (Note: Closing this window will NOT stop the servers)
echo To stop servers, close their individual windows
echo.
pause
