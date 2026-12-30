@echo off
title KhetDrishti launcher

echo Starting ML service (photo scan)...
start "KhetDrishti ML" /D "%~dp0apps\ml-service" cmd /k venv\Scripts\python.exe -m uvicorn main:app

echo Starting website...
start "KhetDrishti Web" /D "%~dp0apps\web" cmd /k npm run dev

echo Waiting for the website to start...
timeout /t 12 /nobreak >nul
start "" http://localhost:3000

echo.
echo Both servers are running in their own windows. Do not close those windows during the demo.
echo To stop them, run stop-demo.bat
timeout /t 5 >nul