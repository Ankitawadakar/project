import React from 'react';
import { Zap, Clock, Users, Battery } from 'lucide-react';

export default function ChargerGrid({ prediction, loading }) {
  if (loading)
    return <div className="glass-card p-6"><div className="shimmer h-64 rounded"/></div>;

  const active    = prediction?.active_chargers    || 0;
  const queue     = prediction?.queue_length       || 0;
  const gridLoad  = prediction?.grid_load_percent  || 0;
  const available = prediction?.available_chargers || 0;
  const wait      = queue > 0 ? `${Math.ceil(queue*25)}m` : '—';

  return (
    <div className="glass-card p-6 animate-fade-in"
         style={{ border:'1px solid rgba(0,212,255,0.15)' }}>
      <div className="flex items-center justify-between mb-5">
        <div>
          <h3 className="font-display font-semibold text-lg" style={{ color:'#00d4ff' }}>
            Charger Grid
          </h3>
          <p className="text-xs font-mono mt-0.5" style={{ color:'rgba(255,255,255,0.35)' }}>
            Live slot availability
          </p>
        </div>
        <span className="px-3 py-1.5 rounded-lg text-sm font-mono font-bold"
          style={{ background: available>0?'rgba(0,255,136,0.1)':'rgba(255,61,113,0.1)',
                   border:     `1px solid ${available>0?'rgba(0,255,136,0.3)':'rgba(255,61,113,0.3)'}`,
                   color:      available>0?'#00ff88':'#ff3d71' }}>
          {available} free
        </span>
      </div>

      {/* Slot grid */}
      <div className="grid grid-cols-5 gap-2 mb-5">
        {Array.from({ length:20 }, (_,i) => (
          <div key={i} className="flex flex-col items-center gap-1 p-2 rounded-lg transition-all duration-500"
               style={{ background: i<active?'rgba(0,255,136,0.1)':'rgba(255,255,255,0.03)',
                        border:     `1px solid ${i<active?'rgba(0,255,136,0.4)':'rgba(255,255,255,0.08)'}` }}>
            <Zap size={14} style={{ color: i<active?'#00ff88':'rgba(255,255,255,0.2)' }}/>
            <span className="font-mono" style={{ fontSize:'10px',
                  color: i<active?'#00ff88':'rgba(255,255,255,0.2)' }}>
              {String(i+1).padStart(2,'0')}
            </span>
            {i<active && <div className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse"/>}
          </div>
        ))}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { Icon:Users,   val:queue,                             unit:'Queue',    color: queue>0?'#ffd700':'#00ff88' },
          { Icon:Clock,   val:wait,                              unit:'Est. Wait', color:'#00d4ff' },
          { Icon:Battery, val:`${gridLoad?.toFixed(0)||0}%`,     unit:'Grid Load', color: gridLoad>80?'#ff3d71':'#c77dff' },
        ].map(({ Icon, val, unit, color }) => (
          <div key={unit} className="p-3 rounded-xl text-center"
               style={{ background:'rgba(255,255,255,0.04)' }}>
            <Icon size={16} className="mx-auto mb-1" style={{ color }}/>
            <p className="text-lg font-display font-bold" style={{ color }}>{val}</p>
            <p className="text-xs" style={{ color:'rgba(255,255,255,0.35)' }}>{unit}</p>
          </div>
        ))}
      </div>

      {/* Load bar */}
      <div className="mt-4">
        <div className="flex justify-between text-xs mb-1"
             style={{ color:'rgba(255,255,255,0.35)' }}>
          <span>Grid Capacity</span>
          <span className="font-mono">{prediction?.power_load_kw?.toFixed(1)||0} / 144 kW</span>
        </div>
        <div className="progress-bar">
          <div className="progress-fill" style={{
            width: `${Math.min(100,gridLoad)}%`,
            background: gridLoad>80 ? 'linear-gradient(90deg,#ff6b35,#ff3d71)' :
                        gridLoad>60 ? 'linear-gradient(90deg,#ffd700,#ff6b35)' :
                                      'linear-gradient(90deg,#00ff88,#00d4ff)',
            boxShadow: `0 0 8px ${gridLoad>80?'#ff3d71':gridLoad>60?'#ffd700':'#00ff88'}`
          }}/>
        </div>
      </div>
    </div>
  );
}