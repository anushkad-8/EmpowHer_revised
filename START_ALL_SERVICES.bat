@echo off
setlocal

REM EmpowHer Platform - Unified startup script
REM Runs all services from one terminal via root package scripts

cd /d "%~dp0"

echo.
echo ========================================
echo   EmpowHer Platform - Unified Startup
echo ========================================
echo.

echo Installing root toolchain if needed...
call npm install
if errorlevel 1 (
	echo.
	echo Root dependency installation failed.
	exit /b 1
)

echo.
echo Starting all services in a single terminal...
echo Press Ctrl+C to stop all services.
echo.
call npm run dev

endlocal

