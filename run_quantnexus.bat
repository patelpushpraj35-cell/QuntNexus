@echo off
echo ======================================================================
echo                QuantNexus Quantum Learning Platform
echo ======================================================================
echo Starting FastAPI Backend (Port 8000) and Next.js Frontend (Port 3000)...
echo.

start "QuantNexus Backend API" cmd /k "cd backend && python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload"
start "QuantNexus Next.js UI" cmd /k "cd frontend && npm run dev"

echo.
echo QuantNexus is starting up!
echo - Frontend: http://localhost:3000
echo - Backend API Docs: http://127.0.0.1:8000/docs
echo.
echo Pre-configured accounts for testing:
echo   Student: student@quantnexus.com / Student@2026
echo   Admin:   admin@quantnexus.com   / Admin@QuantNexus2026!
echo ======================================================================
pause
