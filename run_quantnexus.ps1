Write-Host "======================================================================" -ForegroundColor Cyan
Write-Host "           QuantNexus: Personalized Quantum Learning Platform         " -ForegroundColor Cyan
Write-Host "======================================================================" -ForegroundColor Cyan

$root = $PSScriptRoot

Write-Host "Starting Backend API on http://127.0.0.1:8000 ..." -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$root\backend'; python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload"

Write-Host "Starting Next.js Frontend on http://localhost:3000 ..." -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$root\frontend'; npm run dev"

Write-Host "`nQuantNexus is starting up successfully!" -ForegroundColor Yellow
Write-Host "• Frontend:     http://localhost:3000"
Write-Host "• Backend Docs: http://127.0.0.1:8000/docs"
Write-Host "`nTest Accounts:"
Write-Host "  Student: student@quantnexus.com / Student@2026"
Write-Host "  Admin:   admin@quantnexus.com   / Admin@QuantNexus2026!`n"
