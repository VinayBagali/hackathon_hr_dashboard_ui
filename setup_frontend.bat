@echo off
echo Setting up HR Dashboard Frontend...

REM Navigate to frontend directory if not already there
cd /d "%~dp0"

REM Create .env file if it doesn't exist
if not exist ".env" (
    echo Creating .env file...
    echo REACT_APP_API_URL=http://localhost:8000 > .env
)

REM Install Node.js dependencies
echo Installing dependencies...
npm install

echo.
echo Frontend setup complete!
echo.
echo Environment file created: .env
echo API URL set to: http://localhost:8000
echo.
echo Next steps:
echo 1. Make sure backend is running on http://localhost:8000
echo 2. Run: npm start (or use run_frontend.bat)
echo 3. For production, update REACT_APP_API_URL in .env
echo.
pause
