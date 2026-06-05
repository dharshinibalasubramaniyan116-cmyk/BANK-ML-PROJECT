from flask import Flask, render_template, request, jsonify
import joblib
import numpy as np
import json

app = Flask(__name__)

# Load model
model = joblib.load("bank.pkl")

FEATURES = list(model.feature_names_in_)
CLASSES = model.classes_.tolist()

FEATURE_IMPORTANCES = {
    f: round(float(i), 6)
    for f, i in zip(FEATURES, model.feature_importances_)
}

MODEL_INFO = {
    "type": "Random Forest Classifier",
    "n_estimators": model.n_estimators,
    "max_depth": model.max_depth if model.max_depth else "Unlimited",
    "max_features": model.max_features,
    "criterion": model.get_params()["criterion"],
    "n_features": model.n_features_in_,
    "classes": ["No (0)", "Yes (1)"],
    "random_state": model.get_params()["random_state"],
    "bootstrap": model.get_params()["bootstrap"],
    "min_samples_split": model.get_params()["min_samples_split"],
    "min_samples_leaf": model.get_params()["min_samples_leaf"],
}

# Categorical encodings matching training data (typical Bank Marketing UCI dataset)
JOB_OPTIONS = ["admin.", "blue-collar", "entrepreneur", "housemaid", "management",
               "retired", "self-employed", "services", "student", "technician",
               "unemployed", "unknown"]
MARITAL_OPTIONS = ["divorced", "married", "single"]
EDUCATION_OPTIONS = ["primary", "secondary", "tertiary", "unknown"]
DEFAULT_OPTIONS = ["no", "yes"]
HOUSING_OPTIONS = ["no", "yes"]
LOAN_OPTIONS = ["no", "yes"]
CONTACT_OPTIONS = ["cellular", "telephone", "unknown"]
MONTH_OPTIONS = ["jan", "feb", "mar", "apr", "may", "jun",
                 "jul", "aug", "sep", "oct", "nov", "dec"]
POUTCOME_OPTIONS = ["failure", "other", "success", "unknown"]

CATEGORICAL_MAP = {
    "job": {v: i for i, v in enumerate(JOB_OPTIONS)},
    "marital": {v: i for i, v in enumerate(MARITAL_OPTIONS)},
    "education": {v: i for i, v in enumerate(EDUCATION_OPTIONS)},
    "default": {v: i for i, v in enumerate(DEFAULT_OPTIONS)},
    "housing": {v: i for i, v in enumerate(HOUSING_OPTIONS)},
    "loan": {v: i for i, v in enumerate(LOAN_OPTIONS)},
    "contact": {v: i for i, v in enumerate(CONTACT_OPTIONS)},
    "month": {v: i for i, v in enumerate(MONTH_OPTIONS)},
    "poutcome": {v: i for i, v in enumerate(POUTCOME_OPTIONS)},
}

@app.route("/")
def index():
    return render_template("index.html",
        model_info=MODEL_INFO,
        feature_importances=FEATURE_IMPORTANCES,
        job_options=JOB_OPTIONS,
        marital_options=MARITAL_OPTIONS,
        education_options=EDUCATION_OPTIONS,
        default_options=DEFAULT_OPTIONS,
        housing_options=HOUSING_OPTIONS,
        loan_options=LOAN_OPTIONS,
        contact_options=CONTACT_OPTIONS,
        month_options=MONTH_OPTIONS,
        poutcome_options=POUTCOME_OPTIONS,
    )

@app.route("/predict", methods=["POST"])
def predict():
    try:
        data = request.get_json()

        def encode(key, val):
            if key in CATEGORICAL_MAP:
                return CATEGORICAL_MAP[key].get(str(val).lower(), 0)
            return float(val)

        input_vec = [encode(f, data.get(f, 0)) for f in FEATURES]
        arr = np.array(input_vec).reshape(1, -1)

        prediction = int(model.predict(arr)[0])
        proba = model.predict_proba(arr)[0].tolist()

        return jsonify({
            "prediction": prediction,
            "label": "Yes - Will Subscribe" if prediction == 1 else "No - Will Not Subscribe",
            "confidence": round(max(proba) * 100, 2),
            "probability_no": round(proba[0] * 100, 2),
            "probability_yes": round(proba[1] * 100, 2),
        })
    except Exception as e:
        return jsonify({"error": str(e)}), 400

@app.route("/api/model-info")
def api_model_info():
    return jsonify({
        "model_info": MODEL_INFO,
        "feature_importances": FEATURE_IMPORTANCES,
        "features": FEATURES,
    })

if __name__ == "__main__":
    app.run(debug=True, port=5000)
