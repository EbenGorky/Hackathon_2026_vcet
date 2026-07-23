@echo off
echo ========================================
echo   USAP - Stopping All Servers
echo ========================================
echo.

tasklist /FI "IMAGENAME eq node.exe" 2>nul | find /I "node.exe" >nul
if %errorlevel%==0 (
    echo Found node processes. Killing...
    taskkill /F /IM node.exe >nul 2>&1
    echo All servers stopped.
) else (
    echo No node processes found. Nothing to stop.
)

echo.
pause
