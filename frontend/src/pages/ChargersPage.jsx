import React, { useState, useEffect } from 'react';
import { Zap, Battery, Clock, TrendingUp, RefreshCw } from 'lucide-react';
import { fetchPrediction } from '../utils/api';

export default function ChargersPage() {
  const [prediction, setPrediction] = useState(null);
  const [loading, setLoading]       = useState(true);
  const now = new Date();

  const load = async () => {
    setLoading(true);
    try {
      const r = await fetchPrediction({
        hour:        now.getHours(),
        day_of_week: now.getDay()===0 ? 6 : now.getDay()-1,
        month:       now.getMonth()+1,
        temperature: 28,
        is_weekend:  now.getDay()===0||now.getDay()===6 ? 1 : 0,
      });
      if (r.success) setPrediction(r.prediction);
    } catch(e) { console.error(e); }
    finally    { setLoading(false); }
  };

  useEffect(()=>{ load(); const i=setInterval(load,30000); return ()=>clearInterval(i); },[]);

  const active    = prediction?.active_chargers   || 0;
  const available = prediction?.available_chargers || 0;
  const queue     = prediction?.queue_length       || 0;
  const gridLoad  = prediction?.grid_load_percent  || 0;
  const kwPerUnit = active > 0 ? ((prediction?.power_load_kw||0)/active).toFixed(1) : '0';

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display text-2xl font-bold" style={{ color:'#00ff88' }}>Charger Status</h2>
          <p className="text-sm mt-1" style={{ color:'rgba(255,255,255,0.4)' }}>Live status of all 20 stations</p>
        </div>
        <button onClick={load}
          className="flex items-center gap-2 px-4 py-2 rounded-lg"
          style={{ background:'rgba(0,255,136,0.1)', border:'1px solid rgba(0,255,136,0.3)', color:'#00ff88' }}>
          <RefreshCw size={14} className={loading?'animate-spin':''}/> Refresh
        </button>
      </div>

      <div className="grid grid-cols-4 gap-4">
        {[
          { label:'Active',    value:`${active}/20`, color:'#00ff88', Icon:Zap       },
          { label:'Available', value:available,      color:'#00d4ff', Icon:Battery   },
          { label:'Queue',     value:queue,           color:'#ffd700', Icon:Clock     },
          { label:'Grid Load', value:`${gridLoad?.toFixed(0)||0}%`, color:'#ff6b35', Icon:TrendingUp },
        ].map(({ label, value, color, Icon })=>(
          <div key={label} className="glass-card p-4 text-center" style={{ border:`1px solid ${color}25` }}>
            <Icon size={20} className="mx-auto mb-2" style={{ color }}/>
            <p className="text-2xl font-display font-bold" style={{ color }}>{value}</p>
            <p className="text-xs font-mono mt-1" style={{ color:'rgba(255,255,255,0.35)' }}>{label}</p>
          </div>
        ))}
      </div>

      <div className="glass-card p-6" style={{ border:'1px solid rgba(255,255,255,0.08)' }}>
        <h3 className="font-display font-semibold mb-5" style={{ color:'rgba(255,255,255,0.7)' }}>
          All Charging Stations
        </h3>
        {loading
          ? <div className="grid grid-cols-5 gap-3">{Array(20).fill(0).map((_,i)=><div key={i} className="shimmer h-28 rounded-xl"/>)}</div>
          : <div className="grid grid-cols-4 lg:grid-cols-5 gap-3">
              {Array.from({ length:20 }, (_,i) => {
                const isActive = i < active;
                return (
                  <div key={i} className="relative p-4 rounded-xl transition-all duration-500 flex flex-col items-center gap-2"
                       style={{ background: isActive?'rgba(0,255,136,0.07)':'rgba(255,255,255,0.03)',
                                border:     `1px solid ${isActive?'rgba(0,255,136,0.3)':'rgba(255,255,255,0.07)'}` }}>
                    {isActive && <div className="absolute top-0 left-0 right-0 h-0.5 rounded-t-xl"
                      style={{ background:'linear-gradient(90deg,#00ff88,#00d4ff)' }}/>}
                    <span className="font-mono text-xs font-bold"
                          style={{ color:isActive?'#00ff88':'rgba(255,255,255,0.3)' }}>
                      CH-{String(i+1).padStart(2,'0')}
                    </span>
                    <Zap size={22} style={{ color:isActive?'#00ff88':'rgba(255,255,255,0.15)' }}/>
                    <span className="text-sm font-display font-bold"
                          style={{ color:isActive?'#fff':'rgba(255,255,255,0.2)' }}>
                      {isActive ? `${kwPerUnit} kW` : 'Idle'}
                    </span>
                    {isActive && <div className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse"/>}
                  </div>
                );
              })}
            </div>}
      </div>
    </div>
  );
}