import React, { useState } from 'react';
import { fetchPrediction } from '../utils/api';

/* =========================
   PREDICT FORM
========================= */
function PredictForm({ onResult }) {

  const [f, setF] = useState({
    hour: 18,
    day_of_week: 0,
    month: 6,
    temperature: 32,
    is_weekend: 0
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const days = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

  const run = async () => {
    setLoading(true);
    setError(null);

    try {
      const r = await fetchPrediction(f);
      console.log("API RESPONSE:", r);

      if (r?.success && r?.prediction) {
        onResult(r.prediction);
      } else {
        setError("Prediction failed");
      }

    } catch (e) {
      console.error(e);
      setError("Server error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="glass-card p-6" style={{ border: '1px solid rgba(0,212,255,0.2)' }}>

      <h3 style={{ color: '#00d4ff', marginBottom: '20px' }}>
        Custom Prediction
      </h3>

      <div style={{ display: 'grid', gap: '20px' }}>

        {/* Hour */}
        <div>
          <label style={{ color: '#aaa' }}>
            Hour ({String(f.hour).padStart(2,'0')}:00)
          </label>
          <input
            type="range"
            min={0}
            max={23}
            value={f.hour}
            onChange={e => setF(p => ({ ...p, hour: +e.target.value }))}
            style={{ width: '100%' }}
          />
        </div>

        {/* Temperature */}
        <div>
          <label style={{ color: '#aaa' }}>
            Temperature ({f.temperature}°C)
          </label>
          <input
            type="range"
            min={10}
            max={45}
            value={f.temperature}
            onChange={e => setF(p => ({ ...p, temperature: +e.target.value }))}
            style={{ width: '100%' }}
          />
        </div>

        {/* Day */}
        <div>
          <label style={{ color: '#aaa' }}>Day</label>
          <select
            value={f.day_of_week}
            onChange={e => setF(p => ({ ...p, day_of_week: +e.target.value }))}
            style={{
              width: '100%',
              padding: '10px',
              borderRadius: '8px',
              backgroundColor: '#0b1220',
              border: '1px solid rgba(255,255,255,0.2)',
              color: '#fff'
            }}
          >
            {days.map((d, i) => (
              <option key={i} value={i}>{d}</option>
            ))}
          </select>
        </div>

        {/* Month */}
        <div>
          <label style={{ color: '#aaa' }}>Month</label>
          <select
            value={f.month}
            onChange={e => setF(p => ({ ...p, month: +e.target.value }))}
            style={{
              width: '100%',
              padding: '10px',
              borderRadius: '8px',
              backgroundColor: '#0b1220',
              border: '1px solid rgba(255,255,255,0.2)',
              color: '#fff'
            }}
          >
            {months.map((m, i) => (
              <option key={i} value={i + 1}>{m}</option>
            ))}
          </select>
        </div>

        {/* Weekend */}
        <div>
          <label style={{ color: '#aaa' }}>Weekend?</label>

          <div style={{ display: 'flex', gap: '10px', marginTop: '8px' }}>
            <button
              onClick={() => setF(p => ({ ...p, is_weekend: 0 }))}
              style={{
                flex: 1,
                padding: '10px',
                borderRadius: '8px',
                background: f.is_weekend === 0 ? '#00d4ff' : 'rgba(255,255,255,0.05)',
                color: f.is_weekend === 0 ? '#000' : '#aaa',
                border: 'none'
              }}
            >
              No
            </button>

            <button
              onClick={() => setF(p => ({ ...p, is_weekend: 1 }))}
              style={{
                flex: 1,
                padding: '10px',
                borderRadius: '8px',
                background: f.is_weekend === 1 ? '#00d4ff' : 'rgba(255,255,255,0.05)',
                color: f.is_weekend === 1 ? '#000' : '#aaa',
                border: 'none'
              }}
            >
              Yes
            </button>
          </div>
        </div>

      </div>

      {error && (
        <p style={{ color: 'red', marginTop: '10px' }}>{error}</p>
      )}

      <button
        onClick={run}
        disabled={loading}
        style={{
          marginTop: '20px',
          padding: '12px',
          width: '100%',
          background: '#00d4ff',
          color: 'black',
          borderRadius: '10px',
          fontWeight: 'bold'
        }}
      >
        {loading ? "Predicting..." : "Run Prediction"}
      </button>
    </div>
  );
}

/* =========================
   RESULT BOX
========================= */
function PredictionResult({ result }) {
  if (!result) return null;

  return (
    <div
      className="glass-card p-6"
      style={{
        marginTop: '20px',
        border: '1px solid rgba(0,255,136,0.3)'
      }}
    >
      <h3 style={{ color: '#00ff88' }}>Prediction Result</h3>

      <p>Demand: {result.demand_percent}%</p>

      {/* ✅ FIXED CHARGERS */}
      <p>
        Chargers: {
          result.active_chargers ??
          Math.round((result.demand_percent / 100) * 20)
        }
      </p>

      <p>Price: ₹{result.price_per_kwh}</p>

      {result.alert_level && (
        <p>Alert: {result.alert_level}</p>
      )}
    </div>
  );
}

/* =========================
   MAIN PAGE
========================= */
export default function PredictionsPage() {

  const [result, setResult] = useState(null);

  return (
    <div style={{ padding: '20px' }}>

      <PredictForm onResult={setResult} />

      {result ? (
        <PredictionResult result={result} />
      ) : (
        <p style={{ color: 'gray', marginTop: '20px' }}>
          Run prediction to see result
        </p>
      )}

    </div>
  );
}