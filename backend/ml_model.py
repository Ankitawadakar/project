import pandas as pd
import numpy as np
from sklearn.ensemble import RandomForestRegressor
from sklearn.preprocessing import StandardScaler
from sklearn.model_selection import train_test_split
from sklearn.metrics import mean_absolute_error, r2_score
import joblib, os

# =========================
# PATHS
# =========================
DATA_PATH = os.path.join(os.path.dirname(__file__), '..', 'dataset', 'ev_charging_data.csv')
MODEL_DIR = os.path.join(os.path.dirname(__file__), 'models')


# =========================
# LOAD & PREPROCESS DATA
# =========================
def load_and_preprocess():
    df = pd.read_csv(DATA_PATH, parse_dates=['timestamp'])

    df['hour'] = df['timestamp'].dt.hour
    df['day_of_week'] = df['timestamp'].dt.dayofweek
    df['month'] = df['timestamp'].dt.month
    df['is_weekend'] = df['timestamp'].dt.dayofweek >= 5

    # synthetic temperature
    df['temperature'] = 25 + np.sin(df['hour'] / 24 * 2 * np.pi) * 10

    # cyclic features
    df['hour_sin']  = np.sin(2 * np.pi * df['hour'] / 24)
    df['hour_cos']  = np.cos(2 * np.pi * df['hour'] / 24)
    df['day_sin']   = np.sin(2 * np.pi * df['day_of_week'] / 7)
    df['day_cos']   = np.cos(2 * np.pi * df['day_of_week'] / 7)
    df['month_sin'] = np.sin(2 * np.pi * df['month'] / 12)
    df['month_cos'] = np.cos(2 * np.pi * df['month'] / 12)

    # ✅ If price not present, create it
    if 'price_per_kwh' not in df.columns:
        df['price_per_kwh'] = 8 + (df['power_load'] * 0.02)

    return df


# =========================
# TRAIN MODELS
# =========================
def train_models():
    os.makedirs(MODEL_DIR, exist_ok=True)

    df = load_and_preprocess()

    features = [
        'hour_sin','hour_cos',
        'day_sin','day_cos',
        'month_sin','month_cos',
        'is_weekend','temperature'
    ]

    scaler = StandardScaler()
    X = scaler.fit_transform(df[features])

    joblib.dump(scaler, os.path.join(MODEL_DIR, 'scaler.pkl'))

    metrics = {}

    # ===== POWER MODEL =====
    y_power = df['power_load'].values
    Xtr, Xte, ytr, yte = train_test_split(X, y_power, test_size=0.2, random_state=42)

    power_model = RandomForestRegressor(n_estimators=100, max_depth=10, random_state=42)
    power_model.fit(Xtr, ytr)

    yp = power_model.predict(Xte)
    metrics['power'] = {
        "mae": round(mean_absolute_error(yte, yp), 4),
        "r2": round(r2_score(yte, yp), 4)
    }

    joblib.dump(power_model, os.path.join(MODEL_DIR, 'power_model.pkl'))

    # ===== PRICE MODEL =====
    y_price = df['price_per_kwh'].values
    Xtr, Xte, ytr, yte = train_test_split(X, y_price, test_size=0.2, random_state=42)

    price_model = RandomForestRegressor(n_estimators=100, max_depth=10, random_state=42)
    price_model.fit(Xtr, ytr)

    yp = price_model.predict(Xte)
    metrics['price'] = {
        "mae": round(mean_absolute_error(yte, yp), 4),
        "r2": round(r2_score(yte, yp), 4)
    }

    joblib.dump(price_model, os.path.join(MODEL_DIR, 'price_model.pkl'))

    return metrics


# =========================
# LOAD MODELS
# =========================
def load_models():
    try:
        return {
            'scaler': joblib.load(os.path.join(MODEL_DIR, 'scaler.pkl')),
            'power': joblib.load(os.path.join(MODEL_DIR, 'power_model.pkl')),
            'price': joblib.load(os.path.join(MODEL_DIR, 'price_model.pkl'))
        }
    except:
        print("Models not found → Training...")
        train_models()
        return load_models()


# =========================
# PREDICT FUNCTION
# =========================
def predict(hour, day_of_week, month, temperature, is_weekend, models):

    X_raw = np.array([[
        np.sin(2*np.pi*hour/24), np.cos(2*np.pi*hour/24),
        np.sin(2*np.pi*day_of_week/7), np.cos(2*np.pi*day_of_week/7),
        np.sin(2*np.pi*month/12), np.cos(2*np.pi*month/12),
        is_weekend, temperature
    ]])

    X = models['scaler'].transform(X_raw)

    power = float(max(0, models['power'].predict(X)[0]))

    # ✅ Safe price prediction
    try:
        price = float(max(4, models['price'].predict(X)[0]))
    except:
        price = 8.0

    # convert to %
    demand = min(100, power)

    return {
        "demand_percent": round(demand, 2),
        "price_per_kwh": round(price, 2)
    }