@echo off
cd /d "%~dp0"
echo Installing HarvestHub frontend dependencies...
call npm install --prefix frontend
if errorlevel 1 (
  echo Dependency installation failed. Check your internet connection and Node.js installation.
  pause
  exit /b 1
)
echo Starting HarvestHub...
call npm run dev --prefix frontend
pause
