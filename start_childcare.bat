@echo off
REM ChildCareSupport - Quick Test Script
REM This script helps you test the registration flow

echo.
echo ============================================
echo ChildCareSupport Registration Test Script
echo ============================================
echo.

REM Check if node is installed
node -v >nul 2>&1
if errorlevel 1 (
    echo ERROR: Node.js not found. Please install Node.js first.
    pause
    exit /b 1
)

echo ✓ Node.js found: 
node -v

REM Check ports
echo.
echo Checking if ports are in use...
netstat -ano | findstr ":5176" >nul 2>&1
if not errorlevel 1 (
    echo WARNING: Port 5176 is in use. Please stop other services.
    echo Run this to kill: taskkill /F /IM node.exe
)

REM Start backend
echo.
echo Starting backend server...
echo Press Ctrl+C to stop.
echo.
cd /d "d:\Projects\EmpowHer\ChildCareSupport\backend"
start cmd /k "npm run dev"

REM Wait for backend to start
timeout /t 3 /nobreak

REM Start frontend
echo.
echo Starting frontend server...
echo Press Ctrl+C to stop.
echo.
cd /d "d:\Projects\EmpowHer\ChildCareSupport\frontend"
start cmd /k "npm run dev"

echo.
echo ============================================
echo Servers should be starting...
echo.
echo Backend: http://localhost:5176/api/test
echo Frontend: http://localhost:5176
echo.
echo Open http://localhost:5176 in your browser
echo Watch browser console (F12) for debug logs
echo ============================================
echo.
pause
