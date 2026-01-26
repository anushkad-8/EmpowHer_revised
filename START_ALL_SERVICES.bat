@echo off
REM EmpowHer Platform - Complete Startup Script
REM This script starts all required services

echo.
echo ========================================
echo   EmpowHer Platform Startup Script
echo ========================================
echo.

REM Kill any existing processes
echo Cleaning up any existing processes...
taskkill /F /IM node.exe >nul 2>&1
taskkill /F /IM python.exe >nul 2>&1
timeout /t 2 /nobreak

echo.
echo Starting all services...
echo.

REM Terminal 1: Platform Backend
echo [1/8] Starting Platform Backend (Port 5000)...
start cmd /k "cd D:\Projects\EmpowHer\platform\backend && npm run dev"
timeout /t 3

REM Terminal 2: Platform Frontend
echo [2/8] Starting Platform Frontend (Port 5174)...
start cmd /k "cd D:\Projects\EmpowHer\platform\frontend && npm run dev"
timeout /t 3

REM Terminal 3: RampUp Backend
echo [3/8] Starting RampUp Backend (Port 3001)...
start cmd /k "cd D:\Projects\EmpowHer\RampUp\backend && npm run dev"
timeout /t 3

REM Terminal 4: RampUp Frontend
echo [4/8] Starting RampUp Frontend (Port 5175)...
start cmd /k "cd D:\Projects\EmpowHer\RampUp\frontend && npm run dev"
timeout /t 3

REM Terminal 5: ChildCareSupport Frontend
echo [5/8] Starting ChildCareSupport Frontend (Port 5176)...
start cmd /k "cd D:\Projects\EmpowHer\ChildCareSupport\frontend && npm run dev"
timeout /t 3

REM Terminal 6: ConsideredScheduling Backend
echo [6/8] Starting ConsideredScheduling Backend (Port 5001)...
start cmd /k "cd D:\Projects\EmpowHer\ConsideredScheduling\backend && npx tsx src/index.ts"
timeout /t 3

REM Terminal 7: ConsideredScheduling Frontend
echo [7/8] Starting ConsideredScheduling Frontend (Port 3000)...
start cmd /k "cd D:\Projects\EmpowHer\ConsideredScheduling\frontend && npm run dev"
timeout /t 3

REM Terminal 8: OutcomeEquity
echo [8/8] Starting OutcomeEquity (Port 5002)...
start cmd /k "cd D:\Projects\EmpowHer\OutcomeEquity && python app.py"
timeout /t 3

echo.
echo ========================================
echo   All services started!
echo ========================================
echo.
echo Platform URL: http://localhost:5174
echo.
echo Login with:
echo   Email: anushka@example.com
echo   Role: Employee
echo.
echo All 8 windows should now be open. Keep them running.
echo.
pause
