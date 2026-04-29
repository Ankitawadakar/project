import React, { useMemo } from 'react';
const DAYS  = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
const HOURS = Array.from({ length:24 }, (_,i) => i);

const cellBg = v =>
  v>=80 ? `rgba(255,61,113,${0.1+(v/100)*0.7})`  :
  v>=60 ? `rgba(255,215,0,${0.1+(v/100)*0.7})`   :
  v>=40 ? `rgba(255,107,53,${0.1+(v/100)*0.7})`  :
          `rgba(0,255,136,${0.1+(v/100)*0.7})`;

export default function HeatmapChart({ heatmapData, loading }) {
  const grid = useMemo(() => {
    const m = {};
    (heatmapData||[]).forEach(({ hour, day_of_week, demand_percent }) => {
      m[`${hour}-${day_of_week}`] = demand_percent;
    });
    return m;
  }, [heatmapData]);

  if (loading)
    return <div className="glass-card p-6"><div className="shimmer h-72 rounded"/></div>;

  return (
    <div className="glass-card p-6 animate-fade-in"
         style={{ border:'1px solid rgba(199,125,255,0.15)' }}>
      <h3 className="font-display font-semibold text-lg mb-1" style={{ color:'#c77dff' }}>
        Demand Heatmap
      </h3>
      <p className="text-xs font-mono mb-5" style={{ color:'rgba(255,255,255,0.35)' }}>
        Hour × Day of week — avg demand %
      </p>
      <div className="overflow-x-auto">
        <div className="flex mb-1 ml-8">
          {DAYS.map(d => (
            <div key={d} className="flex-1 text-center text-xs font-mono"
                 style={{ color:'rgba(255,255,255,0.4)', minWidth:'36px' }}>{d}</div>
          ))}
        </div>
        {HOURS.filter((_,i) => i%2===0).map(hour => (
          <div key={hour} className="flex items-center mb-0.5">
            <div className="w-7 text-right pr-2 flex-shrink-0"
                 style={{ color:'rgba(255,255,255,0.3)', fontSize:'10px' }}>
              {String(hour).padStart(2,'0')}
            </div>
            {DAYS.map((_,di) => {
              const v = grid[`${hour}-${di}`] || 0;
              return (
                <div key={di} className="flex-1 rounded-sm group relative transition-all duration-300"
                     style={{ minWidth:'36px', height:'24px', margin:'1px',
                              background: cellBg(v), border:'1px solid rgba(255,255,255,0.05)' }}
                     title={`${DAYS[di]} ${String(hour).padStart(2,'0')}:00 — ${v.toFixed(1)}%`}>
                  <div className="absolute inset-0 flex items-center justify-center
                                  opacity-0 group-hover:opacity-100 transition-opacity"
                       style={{ background:'rgba(0,0,0,0.6)', borderRadius:'3px' }}>
                    <span style={{ color:'#fff', fontSize:'9px', fontFamily:'JetBrains Mono' }}>
                      {v.toFixed(0)}%
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        ))}
      </div>
      {/* Legend */}
      <div className="flex items-center gap-1 mt-4">
        <span className="text-xs mr-1" style={{ color:'rgba(255,255,255,0.35)' }}>Low</span>
        {[5,20,35,50,65,80,95].map(v => (
          <div key={v} className="h-3 flex-1 rounded-sm" style={{ background: cellBg(v) }}/>
        ))}
        <span className="text-xs ml-1" style={{ color:'rgba(255,255,255,0.35)' }}>High</span>
      </div>
    </div>
  );
}