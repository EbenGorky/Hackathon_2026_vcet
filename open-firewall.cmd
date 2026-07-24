@echo off
echo ========================================
echo   USAP - Open Firewall Ports
echo   (Run as Administrator)
echo ========================================
echo.

echo Adding firewall rule for Vite dev server (port 5173)...
netsh advfirewall firewall add rule name=USAP_Vite dir=in action=allow protocol=TCP localport=5173

echo Adding firewall rule for API server (port 3001)...
netsh advfirewall firewall add rule name=USAP_API dir=in action=allow protocol=TCP localport=3001

echo.
echo ========================================
echo   Done! Firewall rules added.
echo   Other devices on your network can now
echo   access USAP on ports 5173 and 3001.
echo ========================================
echo.
pause
