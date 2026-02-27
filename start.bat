@echo off
echo.
echo  Starting AI Healthcare Assistant...
echo.

:: Start Ollama in background
echo  [1/2] Starting Ollama...
start "" ollama serve

:: Wait a moment for Ollama to boot
timeout /t 3 /nobreak > nul

:: Start Flask
echo  [2/2] Starting Flask server...
echo.
echo  -----------------------------------------------
echo   Open your browser and go to:
echo   http://localhost:5000
echo  -----------------------------------------------
echo.
python app.py

pause