# CardioCare Nigeria
## AI-Driven Multilingual Conversational System for Cardiovascular Disease Risk Assessment

---

## Project Overview

CardioCare Nigeria is a web-based conversational system that uses the Claude AI (Anthropic) to conduct cardiovascular disease (CVD) risk interviews in multiple Nigerian languages, then feeds the collected data through three trained machine learning models to produce a risk assessment.

### Key Features
- **Multilingual**: English, Nigerian Pidgin, Hausa, Yoruba, Igbo
- **Conversational**: Claude guides the user naturally, adapting to their language
- **Three ML Models**: Logistic Regression, Random Forest, SVM (trained on UCI Heart Disease dataset)
- **Real-time Results**: Risk gauge + per-model breakdown displayed live
- **Cultural Sensitivity**: Empathetic prompts designed for Nigerian healthcare context

---

## System Architecture

```
Browser (Chat UI)
      │  HTTP  
      ▼
FastAPI Backend (Python)
      │
      ├── Claude API (Anthropic)      ← Multilingual conversation + data extraction
      │         ↕
      │   Language Detection
      │   Risk Factor Collection
      │   Result Explanation
      │
      └── ML Risk Engine
                ├── Logistic Regression
                ├── Random Forest
                └── SVM (RBF kernel)
                      ↑
              UCI Heart Disease Dataset
```

---

## Prerequisites

| Requirement | Version | Notes |
|-------------|---------|-------|
| Python | 3.10+ | [python.org/downloads](https://python.org/downloads) |
| Anthropic API Key | — | [console.anthropic.com](https://console.anthropic.com) |
| Internet connection | — | For Claude API and (first run) UCI dataset download |

---

## Setup Instructions

### Step 1 – Install Python
Download and install Python 3.10 or newer from https://python.org/downloads.
**Important:** Check "Add Python to PATH" during installation.

### Step 2 – Set your API Key
Open `backend/.env` and replace the placeholder:
```
ANTHROPIC_API_KEY=sk-ant-your-actual-key-here
```

### Step 3 – Run setup (one time only)
Open PowerShell in the `cvd-system` directory and run:
```powershell
.\setup.ps1
```
This will:
- Create a Python virtual environment
- Install all dependencies
- Download the UCI Heart Disease dataset (or use synthetic fallback)
- Train and save the three ML models

### Step 4 – Start the server
```powershell
.\start.ps1
```

### Step 5 – Open the application
Navigate to **http://localhost:8000** in your browser.

---

## Manual Setup (Alternative)

```bash
# Create virtual environment
python -m venv backend/venv

# Activate (Windows PowerShell)
backend\venv\Scripts\Activate.ps1

# Install dependencies
pip install -r backend/requirements.txt

# Train models
python backend/train_models.py

# Start server
cd backend
uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```

---

## ML Models

| Model | Description |
|-------|-------------|
| **Logistic Regression** | Baseline linear classifier; interpretable coefficients |
| **Random Forest** | Ensemble of 200 decision trees; handles non-linearity |
| **SVM (RBF kernel)** | Support Vector Machine; effective on small-medium datasets |

### Training Dataset
- **Source**: UCI Heart Disease Dataset (Cleveland Clinic Foundation)
- **Size**: 303 patients (or synthetic fallback if download fails)
- **Features**: age, sex, chest pain type, resting BP, cholesterol, fasting blood sugar, ECG results, max heart rate, exercise-induced angina, ST depression, slope, vessel count, thalassemia
- **Target**: Binary — 0 (no CVD) vs 1 (CVD present)

### Preprocessing Pipeline (per model)
1. Median imputation for missing values
2. Standard scaling (zero mean, unit variance)
3. Model training

---

## Risk Factor Collection (Conversation Flow)

The Claude assistant collects these factors through natural dialogue:

| Factor | Description | Source |
|--------|-------------|--------|
| Age | Patient age in years | Asked directly |
| Sex | Male / Female | Asked directly |
| Chest Pain (cp) | None / Atypical / Non-anginal / Typical angina | Asked as symptoms |
| Resting BP | mmHg (if known) | Optional — can say "I don't know" |
| Cholesterol | mg/dl (if known) | Optional |
| Fasting Blood Sugar | >120 mg/dl? | Optional |
| ECG Result | Normal / Abnormal | Optional |
| Max Heart Rate | bpm during exercise | Optional |
| Exercise Angina | Chest pain during exertion | Asked as symptoms |
| ST Depression | Oldpeak value | Optional |

Missing values are median-imputed by the ML pipeline.

---

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/health` | Health check |
| POST | `/api/chat` | Send message, receive reply + optional risk result |
| POST | `/api/reset?session_id=<id>` | Clear session history |
| GET | `/` | Serve web application |

### Chat Request Body
```json
{
  "session_id": "optional-uuid",
  "message": "User message text",
  "language": "auto"
}
```

### Chat Response
```json
{
  "session_id": "uuid",
  "reply": "Assistant response in user's language",
  "risk_result": {
    "overall_risk": "Low | Moderate | High",
    "avg_cvd_prob": 34.2,
    "majority_vote": "Low",
    "models_agree": true,
    "model_details": {
      "logistic_regression": { "prediction": "Low", "probability_cvd": 28.5 },
      "random_forest":       { "prediction": "Low", "probability_cvd": 31.0 },
      "svm":                 { "prediction": "Low", "probability_cvd": 43.2 }
    }
  },
  "assessment_complete": false
}
```

---

## Project Structure

```
cvd-system/
├── backend/
│   ├── main.py               FastAPI application
│   ├── train_models.py       ML training script
│   ├── requirements.txt      Python dependencies
│   ├── .env                  API keys (not committed)
│   ├── .env.example          Template
│   ├── services/
│   │   ├── claude_service.py Claude API integration
│   │   └── risk_service.py   ML model inference
│   ├── models/               Saved model files (generated)
│   └── data/                 Dataset (downloaded on first run)
├── frontend/
│   ├── index.html            Chat UI
│   ├── style.css             Styling
│   └── app.js                Frontend logic
├── setup.ps1                 One-time setup script
├── start.ps1                 Start the server
└── README.md                 This file
```

---

## Ethical & Clinical Disclaimer

This system is a **screening and educational tool only**. It:
- Does **not** provide medical diagnoses
- Is **not** a substitute for clinical examination
- Should **always** direct users to consult a qualified healthcare professional

Risk scores are probabilistic estimates based on population-level data and may not reflect individual clinical reality.
