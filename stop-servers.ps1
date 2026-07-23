Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  USAP - Stopping All Servers" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan

$processes = Get-Process node -ErrorAction SilentlyContinue

if ($processes) {
    Write-Host "`nFound $($processes.Count) node process(es). Killing..." -ForegroundColor Yellow
    $processes | ForEach-Object {
        Write-Host "  Killed: PID $($_.Id)" -ForegroundColor Red
    }
    $processes | Stop-Process -Force
    Write-Host "`nAll servers stopped." -ForegroundColor Green
} else {
    Write-Host "`nNo node processes found. Nothing to stop." -ForegroundColor Gray
}
