"""
Load trained ML models and run CVD risk predictions.
"""

import os
import json
import numpy as np
import joblib
from typing import Optional

MODELS_DIR = os.path.join(os.path.dirname(__file__), "..", "models")

FEATURE_ORDER = [
    "age", "sex", "cp", "trestbps", "chol", "fbs",
    "restecg", "thalach", "exang", "oldpeak", "slope", "ca", "thal",
]

RISK_LABELS = {0: "Low", 1: "High"}


class RiskService:
    def __init__(self):
        self._models: dict = {}
        self._meta: dict   = {}
        self._loaded       = False

    def _load(self):
        if self._loaded:
            return

        meta_path = os.path.join(MODELS_DIR, "meta.json")
        if not os.path.exists(meta_path):
            raise FileNotFoundError(
                "Models not found. Run `python train_models.py` first."
            )

        with open(meta_path) as f:
            self._meta = json.load(f)

        for name in ("logistic_regression", "random_forest", "svm"):
            path = os.path.join(MODELS_DIR, f"{name}.joblib")
            self._models[name] = joblib.load(path)

        self._loaded = True

    def predict(self, risk_data: dict) -> dict:
        self._load()

        # Build feature vector (fill None with NaN so the imputer handles it)
        row = []
        for feat in FEATURE_ORDER:
            val = risk_data.get(feat)
            row.append(float(val) if val is not None else np.nan)

        X = np.array(row).reshape(1, -1)

        results = {}
        votes   = []
        for name, model in self._models.items():
            pred  = int(model.predict(X)[0])
            proba = model.predict_proba(X)[0]
            prob_cvd   = round(float(proba[1]) * 100, 1)
            prob_nocvd = round(float(proba[0]) * 100, 1)
            results[name] = {
                "prediction":   RISK_LABELS[pred],
                "probability_cvd":   prob_cvd,
                "probability_no_cvd": prob_nocvd,
            }
            votes.append(pred)

        # Majority vote
        majority = int(round(sum(votes) / len(votes)))
        agreement = len(set(votes)) == 1

        # Risk tier based on average probability
        avg_prob = np.mean([r["probability_cvd"] for r in results.values()])
        if avg_prob < 30:
            tier = "Low"
        elif avg_prob < 60:
            tier = "Moderate"
        else:
            tier = "High"

        return {
            "overall_risk":     tier,
            "majority_vote":    RISK_LABELS[majority],
            "models_agree":     agreement,
            "avg_cvd_prob":     round(float(avg_prob), 1),
            "model_details":    results,
            "training_metrics": self._meta.get("metrics", []),
        }


# Singleton
risk_service = RiskService()
