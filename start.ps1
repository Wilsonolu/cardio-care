# start.ps1 — Start the CardioCare Nigeria server
# Run: .\start.ps1

Write-Host "=== Starting CardioCare Nigeria ===" -ForegroundColor Cyan

# Verify .env has API key
$envFile = "backend\.env"
$content = Get-Content $envFile -Raw -ErrorAction SilentlyContinue
if ($content -match "your_anthropic_api_key_here") {
    Write-Host "`nERROR: Please set your ANTHROPIC_API_KEY in backend\.env" -ForegroundColor Red
    Write-Host "  Open backend\.env and replace 'your_anthropic_api_key_here' with your actual key." -ForegroundColor Yellow
    exit 1
}

# Verify models are trained
if (-not (Test-Path "backend\models\meta.json")) {
    Write-Host "`nModels not found. Running training first..." -ForegroundColor Yellow
    & "backend\venv\Scripts\python.exe" backend\train_models.py
}

Write-Host "`nServer starting at http://localhost:8000" -ForegroundColor Green
Write-Host "Press Ctrl+C to stop.`n" -ForegroundColor Gray

Set-Location backend
& "venv\Scripts\uvicorn.exe" main:app --host 0.0.0.0 --port 8000 --reload
