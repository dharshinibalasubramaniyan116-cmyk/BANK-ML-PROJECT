# BankPredict AI — Term Deposit Subscription Predictor

A **premium, world-class** web application for predicting whether a bank client will subscribe to a term deposit, built on a trained **Random Forest Classifier** model.

---

## 🚀 Quick Start

### 1. Install dependencies
```bash
pip install -r requirements.txt
```

### 2. Run the application
```bash
python app.py
```

### 3. Open in your browser
```
http://localhost:5000
```

---

## 📊 Model Details

| Property | Value |
|---|---|
| **Model Type** | Random Forest Classifier |
| **Library** | scikit-learn |
| **Trees** | 100 Decision Trees |
| **Criterion** | Gini Impurity |
| **Max Depth** | Unlimited (deepest: 22) |
| **Max Features** | sqrt (≈4 per split) |
| **Random State** | 42 |
| **Input Features** | 16 |
| **Output** | Binary (0 = No, 1 = Yes) |

### Top Features by Importance
1. **duration** — 35.1% (call duration in seconds)
2. **month** — 11.2% (last contact month)
3. **age** — 11.0% (client age)
4. **balance** — 10.6% (account balance)
5. **day** — 8.9% (day of month)

---

## 📁 Project Structure

```
bank_app/
├── app.py                  # Flask application & prediction API
├── bank.pkl                # Trained Random Forest model
├── requirements.txt
├── templates/
│   └── index.html          # Main UI template
└── static/
    ├── css/
    │   └── style.css       # Premium light theme styles
    └── js/
        └── app.js          # Interactive prediction logic
```

---

## 🔌 API Endpoints

### `GET /`
Renders the main prediction dashboard.

### `POST /predict`
Accepts JSON body with all 16 features and returns prediction.

**Request:**
```json
{
  "age": 35,
  "job": "management",
  "marital": "married",
  "education": "secondary",
  "default": "no",
  "balance": 1500,
  "housing": "yes",
  "loan": "no",
  "contact": "cellular",
  "day": 15,
  "month": "may",
  "duration": 300,
  "campaign": 2,
  "pdays": -1,
  "previous": 0,
  "poutcome": "unknown"
}
```

**Response:**
```json
{
  "prediction": 0,
  "label": "No - Will Not Subscribe",
  "confidence": 87.0,
  "probability_no": 87.0,
  "probability_yes": 13.0
}
```

### `GET /api/model-info`
Returns model metadata and feature importances as JSON.

---

## 🎨 Features
- ✅ Premium light-theme UI with glassmorphism navbar
- ✅ Real-time prediction with confidence scores
- ✅ Feature importance visualization
- ✅ Model architecture diagram
- ✅ Fully responsive (mobile-friendly)
- ✅ Animated progress bars and count-up numbers
- ✅ REST API endpoints

---

## 📦 Dataset
**UCI Bank Marketing Dataset** — Portuguese bank telephone marketing campaigns targeting term deposit subscriptions.
