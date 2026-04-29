import { useState, useEffect, useCallback } from 'react';
import {
  fetchStats,
  fetch24hPredictions,
  fetchWeekPredictions,
  fetchPricing,
  healthCheck
} from '../utils/api';


// =======================
// 📊 STATS
// =======================
export function useStats() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      setData(await fetchStats());
      setError(null);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  return { data, loading, error, refetch: load };
}


// =======================
// ⏱️ 24H PREDICTIONS (FIXED)
// =======================
export function use24hPredictions(temperature = 28) {
  const [data, setData] = useState([]);   // ✅ IMPORTANT FIX
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    try {
      setLoading(true);

      const res = await fetch24hPredictions(temperature);

      console.log("24H API RESPONSE:", res); // 🧪 debug

      // ✅ HANDLE ALL CASES
      if (Array.isArray(res)) {
        setData(res);
      } else if (Array.isArray(res?.predictions)) {
        setData(res.predictions);
      } else {
        setData([]);
      }

      setError(null);
    } catch (e) {
      setError(e.message);
      setData([]); // safety
    } finally {
      setLoading(false);
    }
  }, [temperature]);

  useEffect(() => { load(); }, [load]);

  return { data, loading, error, refetch: load };
}


// =======================
// 📅 WEEK PREDICTIONS
// =======================
export function useWeekPredictions(temperature = 28) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchWeekPredictions(temperature)
      .then(r => {
        if (Array.isArray(r)) setData(r);
        else if (Array.isArray(r?.week)) setData(r.week);
        else setData([]);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [temperature]);

  return { data, loading };
}


// =======================
// 💰 PRICING
// =======================
export function usePricing(temperature = 28) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPricing(temperature)
      .then(r => {
        if (Array.isArray(r)) setData(r);
        else if (Array.isArray(r?.pricing)) setData(r.pricing);
        else setData([]);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [temperature]);

  return { data, loading };
}


// =======================
// 🟢 API HEALTH
// =======================
export function useApiHealth() {
  const [status, setStatus] = useState('checking');

  useEffect(() => {
    const check = async () => {
      try {
        await healthCheck();
        setStatus('online');
      } catch {
        setStatus('offline');
      }
    };

    check();
    const i = setInterval(check, 30000);

    return () => clearInterval(i);
  }, []);

  return status;
}


// =======================
// 🔄 AUTO REFRESH
// =======================
export function useAutoRefresh(callback, ms = 30000) {
  useEffect(() => {
    const i = setInterval(callback, ms);
    return () => clearInterval(i);
  }, [callback, ms]);
}