# setup.ps1 - Run this once to set up the CVD Risk Assessment system

Write-Host "=== CardioCare Nigeria - Setup Script ===" -ForegroundColor Cyan

# 1. Check Python
$python = Get-Command python -ErrorAction SilentlyContinue
if (-not $python) {
    Write-Host "ERROR: Python not found." -ForegroundColor Red
    Write-Host "Please install Python 3.10+ from https://python.org/downloads" -ForegroundColor Yellow
    exit 1
}
Write-Host "[1/4] Python found: $(python --version)" -ForegroundColor Green

# 2. Create virtual environment
Write-Host "[2/4] Creating virtual environment..." -ForegroundColor Cyan
python -m venv backend\venv
if (-not $?) { Write-Host "Failed to create venv" -ForegroundColor Red; exit 1 }
Write-Host "Virtual environment created." -ForegroundColor Green

# 3. Install dependencies
Write-Host "[3/4] Installing Python dependencies..." -ForegroundColor Cyan
& "backend\venv\Scripts\pip.exe" install -r backend\requirements.txt
if (-not $?) { Write-Host "Failed to install dependencies" -ForegroundColor Red; exit 1 }
Write-Host "Dependencies installed." -ForegroundColor Green

# 4. Train ML models
Write-Host "[4/4] Training ML models (this may take 1-2 minutes)..." -ForegroundColor Cyan
& "backend\venv\Scripts\python.exe" backend\train_models.py
if (-not $?) { Write-Host "Model training failed" -ForegroundColor Red; exit 1 }
Write-Host "Models trained and saved." -ForegroundColor Green

Write-Host "=== Setup complete! ===" -ForegroundColor Green
Write-Host "Next steps:" -ForegroundColor Yellow
Write-Host "  1. Make sure your Anthropic API key is in backend\.env"
Write-Host "  2. Run: .\start.ps1"
Write-Host "  3. Open browser to: http://localhost:8000"
