Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  USAP - Starting All Servers" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan

Write-Host "`n[1/3] Killing existing node processes..." -ForegroundColor Yellow
Get-Process node -ErrorAction SilentlyContinue | Stop-Process -Force
Start-Sleep -Seconds 1

Write-Host "[2/3] Starting API server (port 3001)..." -ForegroundColor Yellow
Start-Process cmd -ArgumentList "/c", "cd /d D:\Student_File_vault\apps\server && npx tsx src/index.ts" -WindowStyle Hidden

Write-Host "[3/3] Starting Vite dev server (port 5173)..." -ForegroundColor Yellow
Start-Process cmd -ArgumentList "/c", "cd /d D:\Student_File_vault\apps\web && npx vite --host" -WindowStyle Hidden

Write-Host "`nWaiting for servers to start..." -ForegroundColor Gray
Start-Sleep -Seconds 8

Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "  Server Status" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan

try {
    $api = Invoke-RestMethod -Uri http://localhost:3001/health
    Write-Host "  API Server : http://localhost:3001  [UP]" -ForegroundColor Green
} catch {
    Write-Host "  API Server : http://localhost:3001  [DOWN]" -ForegroundColor Red
}

try {
    $web = Invoke-WebRequest -Uri http://localhost:5173 -UseBasicParsing
    Write-Host "  Vite Dev   : http://localhost:5173  [UP]" -ForegroundColor Green
} catch {
    Write-Host "  Vite Dev   : http://localhost:5173  [DOWN]" -ForegroundColor Red
}

Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "  Login Credentials" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Admin   : admin@usap.com   / admin123"
Write-Host "  Teacher : teacher@usap.com / teacher123"
Write-Host "  Student : student1@usap.com / student123"
Write-Host ""
Write-Host "Open http://localhost:5173 in your browser" -ForegroundColor Green
Write-Host "Run .\stop-servers.ps1 to stop all servers" -ForegroundColor Gray
