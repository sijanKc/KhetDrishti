@echo off
echo Stopping KhetDrishti servers...
for %%P in (3000 8000) do (
  for /f "tokens=5" %%A in ('netstat -aon ^| findstr :%%P ^| findstr LISTENING') do (
    taskkill /F /PID %%A >nul 2>&1
  )
)
echo Done.
timeout /t 3 >nul