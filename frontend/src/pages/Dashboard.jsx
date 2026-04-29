import React, { useState, useCallback, useEffect } from 'react';
import KPICards from '../components/KPICards';
import DemandChart from '../components/DemandChart';
import ChargerChart from '../components/ChargerChart';
import HeatmapChart from '../components/HeatmapChart';
import AlertPanel from '../components/AlertPanel';
import ChargerGrid from '../components/ChargerGrid';
import { useStats, use24hPredictions, useAutoRefresh } from '../hooks/useData';
import { fetchPrediction } from '../utils/api';
import { RefreshCw, Clock } from 'lucide-react';

export default function Dashboard() {

  const { data: stats, loading: statsLoading, refetch: refetchStats } = useStats();

  // ✅ FIX: correct hook usage
  const { data: pred24h, loading: pred24hLoading } = use24hPredictions();

  console.log("Dashboard data:", pred24h);

  const [current, setCurrent] = useState(null);
  const [predLoad, setPredLoad] = useState(true);
  const [lastUpdate, setLastUpdate] = useState(new Date());

  const fetchCurrent = useCallback(async () => {
    const now = new Date();
    try {
      const r = await fetchPrediction({
        hour: now.getHours(),
        day_of_week: now.getDay() === 0 ? 6 : now.getDay() - 1,
        month: now.getMonth() + 1,
        temperature: 28,
        is_weekend: now.getDay() === 0 || now.getDay() === 6 ? 1 : 0,
      });

      if (r.success) {
        setCurrent(r.prediction);
        setLastUpdate(new Date());
      }
    } catch (e) {
      console.error(e);
    } finally {
      setPredLoad(false);
    }
  }, []);

  useEffect(() => { fetchCurrent(); }, [fetchCurrent]);
  useAutoRefresh(fetchCurrent, 30000);

  const refresh = () => {
    fetchCurrent();
    refetchStats();
  };

  return (
    <div className="space-y-6 animate-fade-in">

      {/* HEADER */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display text-2xl font-bold" style={{ color: '#00ff88' }}>
            Grid Command Center
          </h2>
          <div className="flex items-center gap-2 mt-1">
            <Clock size={12} style={{ color: 'rgba(255,255,255,0.3)' }} />
            <p className="text-xs font-mono" style={{ color: 'rgba(255,255,255,0.3)' }}>
              Updated {lastUpdate.toLocaleTimeString()} · Auto-refresh 30s
            </p>
          </div>
        </div>

        <button
          onClick={refresh}
          className="flex items-center gap-2 px-4 py-2 rounded-xl"
          style={{
            background: 'rgba(0,255,136,0.1)',
            border: '1px solid rgba(0,255,136,0.3)',
            color: '#00ff88'
          }}
        >
          <RefreshCw size={14} /> Refresh
        </button>
      </div>

      {/* KPI */}
      <KPICards
        kpis={stats?.kpis || {}}
        currentPrediction={current || {}}
        loading={predLoad}
      />

      {/* CHART + ALERT */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2">

          {/* ✅ FIX: pass array directly */}
          <DemandChart
            predictions={pred24h}
            loading={pred24hLoading}
          />

        </div>

        <AlertPanel prediction={current} loading={predLoad} />
      </div>

      {/* CHARGER + GRAPH */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        <ChargerGrid prediction={current} loading={predLoad} />

        <ChargerChart
          hourlyData={pred24h?.map(item => ({
            time: item.label,
            chargers: item.demand_percent
          })) || []}
          loading={pred24hLoading}
        />

      </div>

      {/* HEATMAP */}
      <HeatmapChart
        heatmapData={pred24h?.map(item => ({
          hour: item.hour,
          value: item.demand_percent
        })) || []}
        loading={pred24hLoading}
      />

    </div>
  );
}