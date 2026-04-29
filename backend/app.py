from flask import Flask, jsonify, request
from flask_cors import CORS
from datetime import datetime, timedelta

from ml_model import load_models, predict, train_models

app = Flask(__name__)
CORS(app)

_models = None


# =========================
# LOAD MODELS
# =========================
def get_models():
    global _models
    if _models is None:
        _models = load_models()
    return _models


# =========================
# HOME ROUTE
# =========================
@app.route("/")
def home():
    return jsonify({
        "message": "EV Charging API is running",
        "available_routes": [
            "/health",
            "/predict (POST)",
            "/predict/24h",
            "/predict/week",
            "/train"
        ]
    })


# =========================
# HEALTH
# =========================
@app.route("/health")
def health():
    return jsonify({"status": "ok"})


# =========================
# TRAIN
# =========================
@app.route("/train", methods=["POST"])
def train():
    try:
        global _models
        metrics = train_models()
        _models = load_models()
        return jsonify({"success": True, "metrics": metrics})
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500


# =========================
# PREDICT (POST)
# =========================
@app.route("/predict", methods=["POST"])
def predict_endpoint():
    try:
        models = get_models()
        data = request.get_json()

        if not data:
            return jsonify({"success": False, "error": "No input data"}), 400

        # Required fields
        required = ["hour", "day_of_week", "month", "temperature", "is_weekend"]
        for field in required:
            if field not in data:
                return jsonify({"success": False, "error": f"Missing {field}"}), 400

        result = predict(
            int(data["hour"]),
            int(data["day_of_week"]),
            int(data["month"]),
            float(data["temperature"]),
            int(data["is_weekend"]),
            models
        )

        return jsonify({
            "success": True,
            "input": data,
            "prediction": result
        })

    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500


# =========================
# 24 HOURS FORECAST
# =========================
@app.route("/predict/24h")
def predict_24h():
    try:
        models = get_models()
        now = datetime.now()

        predictions = []

        for h in range(24):
            future = now + timedelta(hours=h)
            is_weekend = 1 if future.weekday() >= 5 else 0

            result = predict(
                future.hour,
                future.weekday(),
                future.month,
                30,
                is_weekend,
                models
            )

            predictions.append({
                "hour": future.hour,
                "label": future.strftime("%H:00"),
                "demand_percent": result.get("demand_percent", 0),
                "price_per_kwh": result.get("price_per_kwh", 8.0)
            })

        return jsonify({
            "success": True,
            "predictions": predictions
        })

    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500


# =========================
# WEEK FORECAST
# =========================
@app.route("/predict/week")
def predict_week():
    try:
        models = get_models()
        now = datetime.now()

        week_data = []
        days = ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"]

        for i in range(7):
            day = now + timedelta(days=i)
            is_weekend = 1 if day.weekday() >= 5 else 0

            peak = predict(18, day.weekday(), day.month, 30, is_weekend, models)
            off  = predict(3, day.weekday(), day.month, 30, is_weekend, models)

            week_data.append({
                "day": days[day.weekday()],
                "peak_demand": peak.get("demand_percent", 0),
                "off_peak_demand": off.get("demand_percent", 0),
                "price": peak.get("price_per_kwh", 8.0)
            })

        return jsonify({"success": True, "week": week_data})

    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500
    
@app.route("/stats")
def stats():
    return jsonify({
        "kpis": {
            "avg_demand": 65,
            "avg_price": 8.5,
            "avg_power_kw": 120,
            "avg_chargers_active": 10,
            "total_chargers": 20,
            "max_power_kw": 200
        },
        "hourly": [],
        "heatmap": []
    })

# =========================
# RUN SERVER
# =========================
if __name__ == "__main__":
    print("Starting EV Charging API...")
    get_models()
    print("Server running → http://localhost:5000")
    app.run(debug=True, host="0.0.0.0", port=5000)