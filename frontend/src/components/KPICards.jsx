import React from 'react';
import { Zap, DollarSign, AlertTriangle, Activity, Gauge } from 'lucide-react';

function MetricCard({ title, value, unit, subtitle, icon: Icon, color, alert, loading }) {
  const C = {
    green:  { text:'#00ff88', bg:'rgba(0,255,136,0.1)',   border:'rgba(0,255,136,0.2)'   },
    blue:   { text:'#00d4ff', bg:'rgba(0,212,255,0.1)',   border:'rgba(0,212,255,0.2)'   },
    orange: { text:'#ff6b35', bg:'rgba(255,107,53,0.1)',  border:'rgba(255,107,53,0.2)'  },
    red:    { text:'#ff3d71', bg:'rgba(255,61,113,0.1)',  border:'rgba(255,61,113,0.2)'  },
    purple: { text:'#c77dff', bg:'rgba(199,125,255,0.1)', border:'rgba(199,125,255,0.2)' },
  }[color] || { text:'#00ff88', bg:'rgba(0,255,136,0.1)', border:'rgba(0,255,136,0.2)' };

  if (loading)
    return <div className="glass-card p-5"><div className="shimmer h-24 rounded"/></div>;

  return (
    <div className="glass-card p-5 animate-fade-in relative overflow-hidden"
         style={{ border:`1px solid ${C.border}` }}>
      <div className="absolute -top-4 -right-4 w-20 h-20 rounded-full opacity-20"
           style={{ background:C.text, filter:'blur(20px)' }}/>
      <div className="flex items-start justify-between mb-3">
        <p className="text-xs font-mono uppercase tracking-wider"
           style={{ color:'rgba(255,255,255,0.4)' }}>{title}</p>
        <div className="p-2 rounded-lg" style={{ background:C.bg }}>
          <Icon size={16} style={{ color:C.text }}/>
        </div>
      </div>

      <div className="flex items-end gap-2 mb-1">
        <span className="text-3xl font-display font-bold count-up" style={{ color:C.text }}>
          {value}
        </span>
        {unit && <span className="text-sm mb-1" style={{ color:'rgba(255,255,255,0.4)' }}>{unit}</span>}
      </div>

      {subtitle && <p className="text-xs" style={{ color:'rgba(255,255,255,0.35)' }}>{subtitle}</p>}

      {alert && (
        <div className="mt-3 flex items-center gap-2 px-2 py-1 rounded-md"
             style={{ background:'rgba(255,215,0,0.1)', border:'1px solid rgba(255,215,0,0.2)' }}>
          <AlertTriangle size={12} style={{ color:'#ffd700' }}/>
          <span className="text-xs" style={{ color:'#ffd700' }}>{alert}</span>
        </div>
      )}
    </div>
  );
}

export default function KPICards({ kpis = {}, currentPrediction = {}, loading }) {
  const lvl = currentPrediction?.alert_level;

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">

      {/* ✅ Demand */}
      <MetricCard
        title="Current Demand"
        value={
          currentPrediction
            ? `${currentPrediction.demand_percent ?? 0}`
            : (kpis?.avg_demand ?? '--')
        }
        unit="%"
        subtitle="Real-time grid load"
        icon={Activity}
        color={lvl === 'critical' ? 'red' : lvl === 'warning' ? 'orange' : 'green'}
        loading={loading}
        alert={lvl === 'critical' ? 'Critical Load!' : lvl === 'warning' ? 'High Demand' : null}
      />

      {/* ✅ Chargers */}
      <MetricCard
        title="Active Chargers"
        value={
          currentPrediction
            ? `${currentPrediction.active_chargers ?? 0}`
            : (kpis?.avg_chargers_active ?? 0).toFixed(0)
        }
        unit={`/ ${kpis?.total_chargers ?? 20}`}
        subtitle={`${currentPrediction?.available_chargers ?? '--'} available`}
        icon={Zap}
        color="blue"
        loading={loading}
      />

      {/* ✅ Power Load (FIXED) */}
      <MetricCard
        title="Power Load"
        value={
          currentPrediction
            ? (currentPrediction.power_load_kw ?? 0).toFixed(1)
            : (kpis?.avg_power_kw ?? '--')
        }
        unit="kW"
        subtitle={`Peak: ${kpis?.max_power_kw ?? '--'} kW`}
        icon={Gauge}
        color="orange"
        loading={loading}
      />

      {/* ✅ Price (FIXED) */}
      <MetricCard
        title="Live Price"
        value={
          currentPrediction
            ? (currentPrediction.price_per_kwh ?? 0).toFixed(2)
            : (kpis?.avg_price ?? '--')
        }
        unit="₹/kWh"
        subtitle="Dynamic pricing"
        icon={DollarSign}
        color="purple"
        loading={loading}
      />

    </div>
  );
}