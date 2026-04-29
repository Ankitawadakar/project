import React from 'react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip, ReferenceLine, ResponsiveContainer
} from 'recharts';

const Tip = ({ active, payload, label }) =>
  active && payload?.length ? (
    <div style={{
      background: 'rgba(5,5,15,0.95)',
      border: '1px solid rgba(0,255,136,0.3)',
      borderRadius: '10px',
      padding: '10px 14px'
    }}>
      <p style={{ color: '#00ff88', fontFamily: 'JetBrains Mono', fontSize: '12px' }}>
        {label}
      </p>
      {payload.map((p, i) => (
        <p key={i} style={{ color: p.color, fontSize: '12px' }}>
          {p.name}: <strong>{p.value?.toFixed(1)}</strong>
        </p>
      ))}
    </div>
  ) : null;

export default function DemandChart({ predictions, loading }) {

  const data = predictions || [];

  if (loading) {
    return (
      <div className="glass-card p-6">
        <div className="shimmer h-72 rounded" />
      </div>
    );
  }

  return (
    <div
      className="glass-card p-6 animate-fade-in"
      style={{ border: '1px solid rgba(0,212,255,0.15)' }}
    >

      <div className="mb-5">
        <h3
          className="font-display font-semibold text-lg"
          style={{ color: '#00d4ff' }}
        >
          24-Hour Demand Forecast
        </h3>

        <p
          className="text-xs font-mono mt-1"
          style={{ color: 'rgba(255,255,255,0.35)' }}
        >
          ML prediction · auto-refresh every 30s
        </p>
      </div>

      <ResponsiveContainer width="100%" height={260}>
        <AreaChart
          data={data}
          margin={{ top: 5, right: 10, bottom: 5, left: 0 }}
        >

          <defs>
            <linearGradient id="gD" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#00ff88" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#00ff88" stopOpacity={0} />
            </linearGradient>
          </defs>

          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />

          <XAxis dataKey="label" />
          <YAxis />

          <Tooltip content={<Tip />} />

          <ReferenceLine y={80} stroke="red" />
          <ReferenceLine y={60} stroke="yellow" />

          <Area
            type="monotone"
            dataKey="demand_percent"
            stroke="#00ff88"
            fill="url(#gD)"
            strokeWidth={2}
          />

        </AreaChart>
      </ResponsiveContainer>

    </div>
  );
}