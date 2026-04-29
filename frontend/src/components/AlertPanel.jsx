import React, { useState, useEffect } from 'react';
import { AlertTriangle, AlertCircle, CheckCircle, X, Bell } from 'lucide-react';

function makeAlerts(p) {
  if (!p) return [];
  const t = new Date().toLocaleTimeString();
  const a = [];
  if (p.demand_percent >= 80)
    a.push({ id:'d-crit',  type:'critical', message:`Critical demand at ${p.demand_percent}%! Load shed recommended.`, time:t });
  else if (p.demand_percent >= 65)
    a.push({ id:'d-warn',  type:'warning',  message:`High demand: ${p.demand_percent}%. Activate standby chargers.`, time:t });
  if (p.queue_length > 2)
    a.push({ id:'queue',   type:'warning',  message:`Queue of ${p.queue_length} EVs forming. Open overflow bay.`, time:t });
  if (p.grid_load_percent >= 85)
    a.push({ id:'grid-c',  type:'critical', message:`Grid at ${p.grid_load_percent}% — near capacity!`, time:t });
  if (p.available_chargers <= 3)
    a.push({ id:'slots',   type:'warning',  message:`Only ${p.available_chargers} slots free!`, time:t });
  if (p.price_per_kwh > 13)
    a.push({ id:'price',   type:'info',     message:`Peak pricing active: ₹${p.price_per_kwh}/kWh.`, time:t });
  if (!a.length)
    a.push({ id:'ok',      type:'success',  message:`System normal. Demand ${p.demand_percent}%.`, time:t });
  return a;
}

const STYLE = {
  critical:{ color:'#ff3d71', bg:'rgba(255,61,113,0.08)',  border:'rgba(255,61,113,0.25)',  Icon:AlertCircle  },
  warning: { color:'#ffd700', bg:'rgba(255,215,0,0.08)',   border:'rgba(255,215,0,0.25)',   Icon:AlertTriangle},
  info:    { color:'#00d4ff', bg:'rgba(0,212,255,0.08)',   border:'rgba(0,212,255,0.25)',   Icon:Bell         },
  success: { color:'#00ff88', bg:'rgba(0,255,136,0.08)',   border:'rgba(0,255,136,0.25)',   Icon:CheckCircle  },
};

export default function AlertPanel({ prediction, loading }) {
  const [alerts,    setAlerts]    = useState([]);
  const [dismissed, setDismissed] = useState(new Set());

  useEffect(() => {
    if (prediction) { setAlerts(makeAlerts(prediction)); setDismissed(new Set()); }
  }, [prediction]);

  const visible  = alerts.filter(a => !dismissed.has(a.id));
  const critical = visible.filter(a => a.type==='critical').length;

  return (
    <div className="glass-card p-6 animate-fade-in"
         style={{ border:`1px solid ${critical?'rgba(255,61,113,0.25)':'rgba(255,215,0,0.15)'}` }}>
      <div className="flex items-center gap-2 mb-4">
        <Bell size={18} style={{ color: critical ? '#ff3d71' : '#ffd700' }}/>
        <h3 className="font-display font-semibold"
            style={{ color: critical ? '#ff3d71' : '#ffd700' }}>Live Alerts</h3>
        {visible.length > 0 && (
          <span className="text-xs px-2 py-0.5 rounded-full font-mono"
            style={{ background: critical?'rgba(255,61,113,0.2)':'rgba(255,215,0,0.2)',
                     color:      critical?'#ff3d71':'#ffd700' }}>
            {visible.length}
          </span>
        )}
      </div>

      {loading ? (
        <div className="space-y-2">
          {[1,2].map(i => <div key={i} className="shimmer h-14 rounded-xl"/>)}
        </div>
      ) : (
        <div className="max-h-72 overflow-y-auto space-y-2 pr-1">
          {visible.map(({ id, type, message, time }) => {
            const { color, bg, border, Icon } = STYLE[type] || STYLE.info;
            return (
              <div key={id} className="flex items-start gap-3 p-3 rounded-xl animate-slide-up"
                   style={{ background:bg, border:`1px solid ${border}` }}>
                <Icon size={16} style={{ color, marginTop:'2px', flexShrink:0 }}/>
                <div className="flex-1">
                  <p className="text-sm" style={{ color:'rgba(255,255,255,0.85)' }}>{message}</p>
                  <p className="text-xs font-mono mt-0.5" style={{ color:'rgba(255,255,255,0.3)' }}>{time}</p>
                </div>
                <button onClick={() => setDismissed(p => new Set([...p,id]))}
                        className="opacity-50 hover:opacity-100 transition-opacity">
                  <X size={14} style={{ color:'rgba(255,255,255,0.5)' }}/>
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}