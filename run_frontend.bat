@echo off
echo Starting HR Dashboard Frontend...

REM Navigate to frontend directory if not already there
cd /d "%~dp0"

REM Install dependencies if node_modules doesn't exist
if not exist "node_modules" (
    echo Installing dependencies...
    npm install
)

REM Start the React development server
echo Starting development server...
npm start

pause
