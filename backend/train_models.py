"""
Train Logistic Regression, Random Forest, and SVM models on the
UCI Heart Disease (Cleveland) dataset and save them for inference.
"""

import os
import json
import numpy as np
import pandas as pd
import joblib
from sklearn.model_selection import train_test_split, StratifiedKFold, cross_val_score
from sklearn.preprocessing import StandardScaler
from sklearn.impute import SimpleImputer
from sklearn.pipeline import Pipeline
from sklearn.linear_model import LogisticRegression
from sklearn.ensemble import RandomForestClassifier
from sklearn.svm import SVC
from sklearn.calibration import CalibratedClassifierCV
from sklearn.metrics import (
    classification_report, roc_auc_score, accuracy_score,
    precision_score, recall_score, f1_score, confusion_matrix,
)

MODELS_DIR = os.path.join(os.path.dirname(__file__), "models")
DATA_DIR   = os.path.join(os.path.dirname(__file__), "data")

COLUMNS = [
    "age", "sex", "cp", "trestbps", "chol", "fbs",
    "restecg", "thalach", "exang", "oldpeak", "slope", "ca", "thal", "target",
]

# ── data ──────────────────────────────────────────────────────────────────────

def load_data() -> pd.DataFrame:
    local_path = os.path.join(DATA_DIR, "heart_cleveland.csv")
    if os.path.exists(local_path):
        print(f"Loading data from {local_path}")
        df = pd.read_csv(local_path, names=COLUMNS, na_values="?")
    else:
        url = (
            "https://archive.ics.uci.edu/ml/machine-learning-databases/"
            "heart-disease/processed.cleveland.data"
        )
        print(f"Downloading data from UCI repository …")
        try:
            df = pd.read_csv(url, names=COLUMNS, na_values="?")
            os.makedirs(DATA_DIR, exist_ok=True)
            df.to_csv(local_path, index=False, header=False)
            print(f"Saved to {local_path}")
        except Exception as exc:
            print(f"Download failed ({exc}). Generating synthetic data …")
            df = _synthetic_data()

    # Binarise target: 0 = no disease, 1 = disease
    df["target"] = (df["target"] > 0).astype(int)
    return df


def _synthetic_data(n: int = 400, seed: int = 42) -> pd.DataFrame:
    """Synthetic dataset that mimics UCI Cleveland statistics."""
    rng = np.random.default_rng(seed)
    age     = rng.integers(29, 77, n)
    sex     = rng.integers(0, 2, n)
    cp      = rng.integers(0, 4, n)
    trestbps= rng.integers(94, 200, n).astype(float)
    chol    = rng.integers(126, 564, n).astype(float)
    fbs     = rng.integers(0, 2, n).astype(float)
    restecg = rng.integers(0, 3, n).astype(float)
    thalach = rng.integers(71, 202, n).astype(float)
    exang   = rng.integers(0, 2, n).astype(float)
    oldpeak = np.round(rng.uniform(0, 6.2, n), 1)
    slope   = rng.integers(0, 3, n).astype(float)
    ca      = rng.integers(0, 4, n).astype(float)
    thal    = rng.choice([3.0, 6.0, 7.0], n)

    # Simple logistic rule for target (so the model has signal to learn)
    logit = (
        0.04 * age - 0.5 * sex - 0.3 * cp
        + 0.01 * trestbps + 0.002 * chol
        + 0.4 * fbs - 0.01 * thalach
        + 0.5 * exang + 0.3 * oldpeak
        + 0.4 * ca - 1.0
    )
    prob   = 1 / (1 + np.exp(-logit))
    target = (rng.uniform(0, 1, n) < prob).astype(int)

    return pd.DataFrame(
        dict(age=age, sex=sex, cp=cp, trestbps=trestbps, chol=chol,
             fbs=fbs, restecg=restecg, thalach=thalach, exang=exang,
             oldpeak=oldpeak, slope=slope, ca=ca, thal=thal, target=target)
    )


# ── training ──────────────────────────────────────────────────────────────────

def build_pipeline(clf) -> Pipeline:
    return Pipeline([
        ("imputer", SimpleImputer(strategy="median")),
        ("scaler",  StandardScaler()),
        ("clf",     clf),
    ])


def evaluate(model, X_test, y_test, name: str) -> dict:
    y_pred = model.predict(X_test)
    y_prob = (
        model.predict_proba(X_test)[:, 1]
        if hasattr(model, "predict_proba")
        else model.decision_function(X_test)
    )
    metrics = {
        "model":     name,
        "accuracy":  round(accuracy_score(y_test, y_pred), 4),
        "precision": round(precision_score(y_test, y_pred), 4),
        "recall":    round(recall_score(y_test, y_pred), 4),
        "f1":        round(f1_score(y_test, y_pred), 4),
        "auc_roc":   round(roc_auc_score(y_test, y_prob), 4),
    }
    print(f"\n{'─'*50}")
    print(f"  {name}")
    print(f"{'─'*50}")
    for k, v in metrics.items():
        if k != "model":
            print(f"  {k:<12}: {v}")
    print(classification_report(y_test, y_pred, target_names=["No CVD", "CVD"]))
    return metrics


def train_and_save():
    os.makedirs(MODELS_DIR, exist_ok=True)

    df  = load_data()
    X   = df.drop("target", axis=1)
    y   = df["target"]

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=y
    )
    print(f"\nDataset: {len(df)} rows  |  CVD prevalence: {y.mean():.1%}")
    print(f"Train: {len(X_train)}  |  Test: {len(X_test)}")

    models = {
        "logistic_regression": build_pipeline(
            LogisticRegression(max_iter=1000, random_state=42, C=1.0)
        ),
        "random_forest": build_pipeline(
            RandomForestClassifier(n_estimators=200, random_state=42, max_depth=8)
        ),
        "svm": build_pipeline(
            CalibratedClassifierCV(SVC(kernel="rbf", random_state=42, C=1.0), ensemble=False)
        ),
    }

    all_metrics = []
    for name, pipeline in models.items():
        print(f"\nTraining {name} …")
        pipeline.fit(X_train, y_train)
        metrics = evaluate(pipeline, X_test, y_test, name)
        all_metrics.append(metrics)

        path = os.path.join(MODELS_DIR, f"{name}.joblib")
        joblib.dump(pipeline, path)
        print(f"  Saved → {path}")

    # Save feature names and median values (for imputation reference in API)
    medians = X_train.median().to_dict()
    meta = {
        "features":   list(X.columns),
        "train_medians": {k: float(v) for k, v in medians.items()},
        "metrics":    all_metrics,
    }
    meta_path = os.path.join(MODELS_DIR, "meta.json")
    with open(meta_path, "w") as f:
        json.dump(meta, f, indent=2)
    print(f"\nMeta saved → {meta_path}")
    print("\nAll models trained successfully.")


if __name__ == "__main__":
    train_and_save()
