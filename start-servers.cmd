@echo off
echo ========================================
echo   USAP - Starting All Servers
echo ========================================
echo.

echo [1/3] Killing existing node processes...
taskkill /F /IM node.exe >nul 2>&1
timeout /t 1 /nobreak >nul

echo [2/3] Starting API server (port 3001)...
start "USAP-API" cmd /c "cd /d D:\Student_File_vault\apps\server && npx tsx src/index.ts"

echo [3/3] Starting Vite dev server (port 5173)...
start "USAP-Vite" cmd /c "cd /d D:\Student_File_vault\apps\web && npx vite"

echo.
echo Waiting for servers to start...
timeout /t 8 /nobreak >nul

echo.
echo ========================================
echo   Detecting Network IP...
echo ========================================

set "LOCAL_IP="
for /f "tokens=2 delims=:" %%a in ('ipconfig ^| findstr /i "IPv4" ^| findstr /v "127.0.0.1"') do (
    set "LOCAL_IP=%%a"
)
set "LOCAL_IP=%LOCAL_IP: =%"

echo.
echo ========================================
echo   Server Status
echo ========================================

curl -s http://localhost:3001/health >nul 2>&1
if %errorlevel%==0 (
    echo   API Server : http://localhost:3001  [UP]
) else (
    echo   API Server : http://localhost:3001  [DOWN]
)

curl -s http://localhost:5173 >nul 2>&1
if %errorlevel%==0 (
    echo   Vite Dev   : http://localhost:5173  [UP]
) else (
    echo   Vite Dev   : http://localhost:5173  [DOWN]
)

echo.
echo ========================================
echo   Login Credentials
echo ========================================
echo   Admin   : admin@usap.com    / admin123
echo   Teacher : teacher@usap.com  / teacher123
echo   Student : student1@usap.com / student123

if defined LOCAL_IP (
    echo.
    echo ========================================
    echo   Network Access
    echo ========================================
    echo   Share this URL with anyone on your network:
    echo.
    echo   http://%LOCAL_IP%:5173
    echo.
    echo   Anyone on the same WiFi/LAN can open this URL
    echo   to access the platform from their device.
)

echo.
echo Run stop-servers.cmd to stop all servers
echo.
pause
